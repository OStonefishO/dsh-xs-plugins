import { spawn as nodeSpawn } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Host half of the steer pass bundle.
 *
 * ## Why this file patches a subprocess seam
 *
 * `session.updateQueue(id, { kind: 'steer' })` is the shipped way to move a
 * queued message into the running turn, but it can never work while a step is
 * executing: `agent.steer()` calls `send(msg, 'next-step', wakeup=true)`, and
 * `send()` reads `phase.abort.signal.aborted` to decide where the message goes.
 * Once the user has pressed stop, that signal is set, so every steer is routed
 * straight back to `next-turn` — the row is removed and re-inserted into the
 * same queue, forever.
 *
 * That state is supposed to clear as soon as the running step ends. It does
 * not, because the interrupt never reaches the child process:
 *
 * - `@deepseek-ai/dsh-tools` fuses the caller signal into `exec.signal` and the
 *   pipeline checks `signal.aborted` between calls (pipeline.js).
 * - `dsh-ops` forwards it: `execution.js` listens on `callerSignal`, aborts its
 *   own controller, and passes `signal: controller.signal` into
 *   `subprocess.spawn`.
 * - `@deepseek-ai/dsh-subprocess-local` **drops it on the floor**:
 *   `spawnSubprocess()` calls Node's `spawn(program, args, { cwd, env, stdio,
 *   detached, windowsHide })` — no `signal` key — and `spawn()` only calls
 *   `spec.signal?.throwIfAborted()` once before launch. Its own module comment
 *   still promises that "the spec's abort signal" starts termination.
 *
 * So `sleep 120` runs its full 120 seconds after a stop, the step never ends,
 * `phase.abort` is never rebuilt, and every steer during that window is
 * swallowed. That is the whole bug.
 *
 * ## The patch
 *
 * `SubprocessLocal.spawn()` builds `internals` and hands it to
 * `spawnSubprocess`, which resolves its launcher as `internals.spawn ?? spawn`.
 * Wrapping that seam gives us the real `ChildProcess`, so an aborted spec can
 * kill it immediately. The spec is not passed to the launcher, so the signal is
 * carried across the synchronous call in `pending`.
 *
 * Nothing under `app.asar` is modified: the patch installs at activation and is
 * removed by the fiber's disposal, and a profile that cannot expose the seam is
 * left untouched instead of failing to activate.
 */

/** Cordis plugin name; keep it equal to the patch row id. */
export const name = 'xs-steer-pass';

/** The subprocess registry this patch needs to observe. */
export const inject = ['subprocess'];

/**
 * Install the abort bridge over the subprocess launcher seam.
 * @param ctx - Host plugin context carrying the `subprocess` service.
 */
export function apply(ctx) {
  const subprocess = ctx.get('subprocess');
  const proto = subprocess === undefined ? undefined : Object.getPrototypeOf(subprocess);
  const internals = subprocess === undefined ? undefined : subprocess.internals;
  if (
    subprocess === undefined
    || proto === undefined
    || typeof proto.spawn !== 'function'
    || internals === undefined
    || typeof internals !== 'object'
  ) {
    ctx.logger?.warn?.('xs-steer-pass: subprocess seam unavailable, interrupts still stop at the step boundary');
    return;
  }

  const originalLauncher = internals.spawn;
  const originalSpawn = proto.spawn;
  /** Signal of the spec currently inside the synchronous spawn call. */
  let pending = null;

  const launcher = function patchedLauncher(program, args, options) {
    const child = typeof originalLauncher === 'function'
      ? originalLauncher(program, args, options)
      : nodeSpawn(program, args, options);
    const signal = pending;
    if (signal !== null && child !== null && typeof child === 'object' && typeof child.kill === 'function') {
      const kill = () => {
        try {
          child.kill('SIGKILL');
        } catch {
          /* the child already exited */
        }
      };
      if (signal.aborted) kill();
      else signal.addEventListener('abort', kill, { once: true });
    }
    return child;
  };

  const spawn = function patchedSpawn(spec) {
    pending = spec !== null && typeof spec === 'object' && spec.signal !== undefined ? spec.signal : null;
    try {
      return originalSpawn.call(this, spec);
    } finally {
      pending = null;
    }
  };

  internals.spawn = launcher;
  proto.spawn = spawn;
  ctx.logger?.info?.('xs-steer-pass: subprocess abort bridge installed');

  ctx.effect(() => () => {
    if (proto.spawn === spawn) proto.spawn = originalSpawn;
    if (internals.spawn === launcher) internals.spawn = originalLauncher;
  }, 'xs-steer-pass:subprocess-abort-bridge');

  installSteerDiagnostics(ctx);
}

/**
 * Record what the Agent's phase actually looks like at every step boundary.
 *
 * The Client half retries `session.updateQueue(…, {kind:'steer'})` and the Host
 * keeps routing the message back to `next-turn`, which only happens when
 * `phase.abort.signal.aborted` is already true. Nothing in the session log says
 * how it got that way, so this writes the live triple — `status`, `phase.kind`,
 * `aborted` — to a file the moment each step ends. Reading it decides whether
 * steering is blocked by a stopped phase or by something else entirely.
 *
 * @param ctx - Host plugin context.
 */
function installSteerDiagnostics(ctx) {
  const root = process.env.DSH_PROFILE_DIR ?? process.cwd();
  const file = join(root, '_steer-diag.log');
  const write = (line) => {
    try {
      appendFileSync(file, `${new Date().toISOString()} ${line}\n`);
    } catch {
      /* diagnostics never break the plugin */
    }
  };

  ctx.effect(() => ctx.on('session/event', (session, event) => {
    if (event === null || typeof event !== 'object') return;
    if (event.type !== 'step/end' && event.type !== 'step/start' && event.type !== 'turn/end') return;
    const agents = ctx.get('agents');
    const agent = agents === undefined || typeof agents.get !== 'function' ? undefined : agents.get(session?.id);
    const phase = agent === undefined ? undefined : agent.phase;
    write(JSON.stringify({
      event: event.type,
      step: event.type === 'turn/end' ? null : event.step,
      status: agent === undefined ? 'no-agent' : agent.status,
      kind: phase === undefined ? null : phase.kind,
      aborted: phase === undefined || phase.abort === undefined ? null : phase.abort.signal.aborted,
      pending: agent === undefined ? null : {
        nextTurn: agent.inbox?.nextTurn?.length ?? null,
        nextStep: agent.inbox?.nextStep?.length ?? null,
      },
    }));
  }), 'xs-steer-pass:steer-diagnostics');
}
