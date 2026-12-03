window.__ModuleLoader__.load({
  id: 'xs-steer-pass',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'xsSteerPass';
    const DOCK_ID = 'xs-steer';
    const MAX_ROWS = 3;
    const EXCERPT = 28;

    //#region locale
    const zh = {
      'dock.label': '插队通行证',
      'dock.title': '排队 {n} 条',
      'dock.more': '还有 {n} 条',
      'dock.steerAll': '插队',
      'dock.steering': '插队中…',
      'dock.rowHint': '排到当前步骤后面：工具一跑完就先处理它',
      'dock.shortcut': 'Ctrl/⌘+Shift+Enter',
      'dock.unavailable': '当前没有运行中的回合，消息会正常排队处理',
      'dock.queuedNext': '插队中，请等候…（工具跑完立刻处理）',
      'dock.stuck': '这一步收不下，工具跑完才轮到它',
      'dock.waiting': '插队中，请等候…',
      'dock.timeout': '工具跑了很久还没结束，消息仍排在它后面',
      'dock.locked': '插队没成功，消息会在回合结束时处理',
      'dock.nosession': '会话还没连上，插队不可用（稍等再点）',
      'dock.force': '强制打断',
      'dock.forcing': '正在打断…',
      'dock.forced': '已打断当前步骤，消息马上处理',
      'dock.failed': '插队失败，请重试',
      'dock.moved': '已插入 {n} 条',
      'dock.empty': '空消息',
      'dock.attachment': '［附件］',
    };
    const en = {
      'dock.label': 'Queue steer pass',
      'dock.title': '{n} queued',
      'dock.more': '+{n} more',
      'dock.steerAll': 'Steer',
      'dock.steering': 'Steering…',
      'dock.rowHint': 'Line it up behind this step: it runs as soon as the tool finishes',
      'dock.shortcut': 'Ctrl/⌘+Shift+Enter',
      'dock.unavailable': 'No turn is running; the message stays queued',
      'dock.queuedNext': 'Steering — please wait… (handled as soon as the tool finishes)',
      'dock.stuck': 'This step cannot take it; the message waits for the tool to finish',
      'dock.waiting': 'Steering — please wait…',
      'dock.timeout': 'The tool has been running a long time; the message stays queued behind it',
      'dock.locked': 'Steering did not land; the message is handled when the turn ends',
      'dock.nosession': 'The session is not connected yet, so steering is unavailable',
      'dock.force': 'Force interrupt',
      'dock.forcing': 'Interrupting…',
      'dock.forced': 'Step interrupted; the message is handled now',
      'dock.failed': 'Steering failed. Try again.',
      'dock.moved': 'Steered {n}',
      'dock.empty': 'Empty message',
      'dock.attachment': '[attachment]',
    };
    //#endregion

    //#region styles
    const CSS = [
      '.xs-sp-root{box-sizing:border-box;display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%;padding:2px 2px 4px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary);}',
      '.xs-sp-badge{display:inline-flex;align-items:center;gap:5px;flex:none;font-weight:600;color:var(--dsw-alias-label-primary);letter-spacing:.01em;}',
      '.xs-sp-bolt{display:inline-flex;flex:none;color:var(--dsw-alias-brand-primary);}',
      '.xs-sp-rows{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;}',
      '.xs-sp-chip{display:inline-flex;align-items:center;gap:6px;max-width:232px;min-width:0;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:3px 11px;background:transparent;color:inherit;font:inherit;cursor:pointer;transition:border-color .15s ease,color .15s ease,background .15s ease;}',
      '.xs-sp-chip:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);}',
      '.xs-sp-chip:disabled{cursor:default;opacity:.55;}',
      '.xs-sp-chipText{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}',
      '.xs-sp-more{flex:none;font-size:11px;color:var(--dsw-alias-label-secondary);opacity:.8;}',
      '.xs-sp-steer{flex:none;display:inline-flex;align-items:center;gap:5px;border:1px solid var(--dsw-alias-brand-primary);border-radius:999px;padding:3px 12px;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:12px;font-weight:600;cursor:pointer;transition:background .15s ease,color .15s ease;}',
      '.xs-sp-steer:hover:not(:disabled){background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);}',
      '.xs-sp-steer:disabled{cursor:default;opacity:.55;}',
      '.xs-sp-hint{flex:none;font-size:11px;color:var(--dsw-alias-label-secondary);opacity:.65;}',
      '.xs-sp-notice{flex:none;display:inline-flex;align-items:center;gap:8px;font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid transparent;}',
      '.xs-sp-notice-ok{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent);}',
      '.xs-sp-notice-warn{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 40%,transparent);}',
      '.xs-sp-notice-error{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent);}',
      '.xs-sp-force{border:1px solid currentColor;border-radius:999px;padding:0 7px;background:transparent;color:inherit;font:inherit;font-size:11px;font-weight:600;cursor:pointer;line-height:1.5;}',
      '.xs-sp-force:hover{background:currentColor;color:var(--dsw-alias-bg-base);}',
    ].join('\n');

    /** Style element rendered with the dock row so unmounting removes it. */
    function Styles() {
      return h('style', { 'data-xs-steer-pass': 'style' }, CSS);
    }

    /** Bolt glyph used by the badge and the primary control. */
    function Bolt(props) {
      const size = props && props.size ? props.size : 13;
      return h('svg', {
        className: 'xs-sp-bolt',
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        'aria-hidden': true,
        focusable: false,
      }, h('path', {
        d: 'M13.5 2 4 14h5.5L9 22l10-12h-5.6L13.5 2Z',
        fill: 'currentColor',
      }));
    }
    //#endregion

    //#region data hooks
    const EMPTY = Object.freeze([]);
    const subscribeNothing = () => () => {};

    /**
     * Resolve the business Session the controller keeps for one id. `binding`
     * borrows an already-retained generation; the retain-info subscription
     * only exists to re-render once that generation appears.
     * @param sessions - Client sessions service, possibly not mounted yet.
     * @param sessionId - addressed session.
     * @returns the live Session object, or undefined before it is retained.
     */
    function useSession(sessions, sessionId) {
      const [revision, bump] = React.useState(0);
      React.useEffect(() => {
        if (!sessions || !sessionId) return undefined;
        let info;
        try {
          info = sessions.retainInfo(sessionId);
        } catch (error) {
          return undefined;
        }
        if (!info || typeof info.subscribe !== 'function') return undefined;
        return info.subscribe(() => bump((value) => value + 1));
      }, [sessions, sessionId]);
      return React.useMemo(() => {
        if (!sessions || !sessionId) return undefined;
        try {
          return sessions.binding(sessionId)?.session;
        } catch (error) {
          return undefined;
        }
      }, [sessions, sessionId, revision]);
    }

    /**
     * Subscribe to the Session's `inbox` projection: `next-turn` holds the
     * messages waiting for the current turn to end, `next-step` the ones that
     * already merge into it.
     * @param session - live Session, if any.
     * @returns the projection value, or undefined while unobserved.
     */
    function useInbox(session) {
      const face = session && session.projections && typeof session.projections.faceOf === 'function'
        ? session.projections.faceOf('inbox')
        : undefined;
      const subscribe = React.useCallback(
        (listener) => (face ? face.subscribe(listener) : subscribeNothing()),
        [face],
      );
      const getSnapshot = React.useCallback(
        () => (face ? face.getSnapshot() : undefined),
        [face],
      );
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }
    //#endregion

    //#region text helpers
    /**
     * One-line preview of a queued message's content blocks.
     * @param item - queue item carrying the original content array.
     * @param t - bound translator.
     * @returns a trimmed single-line excerpt.
     */
    function excerptOf(item, t) {
      const parts = Array.isArray(item && item.content) ? item.content : [];
      const text = parts
        .filter((part) => part && part.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (text.length > 0) return text.length > EXCERPT ? `${text.slice(0, EXCERPT)}…` : text;
      const hasAttachment = parts.some((part) => part && (part.type === 'image' || part.type === 'file'));
      return hasAttachment ? t('dock.attachment') : t('dock.empty');
    }

    /** Format a template carrying a single `{n}` placeholder. */
    function fill(template, n) {
      return typeof template === 'string' ? template.replace('{n}', String(n)) : String(n);
    }
    //#endregion

    //#region component
    /**
     * Queue strip under the composer. It lists what is still waiting for the
     * current turn to finish and steers items into the running turn through
     * the shipped `session.updateQueue(..., { kind: 'steer' })` command.
     * @param props - `sessionId` from the slot injection plus the Client api bag.
     * @returns the strip, or null when nothing is queued and nothing to report.
     */
    function SteerDock(props) {
      const sessionId = props && props.sessionId;
      const api = props && props.api;
      const t = api && api.t ? api.t : (key) => key;
      const session = useSession(api && api.sessions, sessionId);
      const inbox = useInbox(session);
      const queued = Array.isArray(inbox && inbox['next-turn']) ? inbox['next-turn'] : EMPTY;
      const [busy, setBusy] = React.useState(null);
      const [notice, setNotice] = React.useState(null);

      React.useEffect(() => {
        if (!notice) return undefined;
        const timer = setTimeout(() => setNotice(null), 3200);
        return () => clearTimeout(timer);
      }, [notice]);

      const latestQueued = React.useRef(queued);
      latestQueued.current = queued;

      /**
       * Default path: `agent.steer()` moves the message to `next-step` without
       * touching the running tool, so it is handled the moment this step
       * finishes — no interrupted work, no half-written files.
       *
       * It only works while the phase abort signal is clear. Once the user has
       * stopped a turn, `send()` routes the message straight back to
       * `next-turn` and the call returns `session/steer-unavailable`. Rather
       * than asking for a second click, the dock keeps watching: it re-reads the
       * projection and retries on a widening interval until the running tool
       * releases the step, then the steer lands and the message is handled.
       */
      const poll = React.useRef(null);

      const stopPolling = React.useCallback(() => {
        if (poll.current !== null) {
          clearTimeout(poll.current);
          poll.current = null;
        }
      }, []);

      React.useEffect(() => stopPolling, [stopPolling]);

      const watch = React.useCallback((ids, delay, attempts) => {
        stopPolling();
        /** Consecutive ticks that moved nothing; a stopped turn never recovers. */
        let misses = 0;
        let lastCode = null;
        const tick = async () => {
          poll.current = null;
          const present = new Set((latestQueued.current ?? EMPTY).map((item) => item && item.id));
          const waiting = ids.filter((id) => present.has(id));
          if (waiting.length === 0) {
            setBusy(null);
            setNotice({ kind: 'ok', text: fill(t('dock.queuedNext'), ids.length) });
            return;
          }
          let landed = 0;
          for (const id of waiting) {
            try {
              const result = await session.updateQueue(id, { kind: 'steer' });
              if (result && result.ok) landed += 1;
              else lastCode = result && result.error ? result.error.code : 'no-result';
            } catch (error) {
              lastCode = (error && error.code) || 'threw';
            }
          }
          if (landed > 0) {
            setBusy(null);
            setNotice({ kind: 'ok', text: fill(t('dock.queuedNext'), landed) });
            return;
          }
          const next = attempts + 1;
          // A stopped phase keeps `wakingAfterAbort` true for the rest of the
          // turn, so retrying forever only spams the Host. Give up quickly and
          // say why: the message is still queued and lands when the turn ends.
          misses += 1;
          if (misses >= 3) {
            setBusy(null);
            setNotice({ kind: 'warn', text: `${t('dock.locked')} [${lastCode ?? 'none'}]` });
            return;
          }
          if (next > 90) {
            setBusy(null);
            setNotice({ kind: 'warn', text: t('dock.timeout') });
            return;
          }
          setNotice({ kind: 'warn', text: t('dock.waiting') });
          poll.current = setTimeout(() => {
            void tick();
          }, Math.min(delay + 400, 2500));
        };
        void tick();
      }, [session, t, stopPolling]);

      /**
       * One click: line the message up now, then keep the watch running until
       * the projection confirms it landed. No second click, no killed tool.
       */
      const steer = React.useCallback((only) => {
        if (!session) {
          setNotice({ kind: 'error', text: t('dock.nosession') });
          return;
        }
        const ids = Array.isArray(only) && only.length > 0
          ? only.filter((id) => typeof id === 'string')
          : queued.map((item) => item && item.id).filter((id) => typeof id === 'string');
        if (ids.length === 0) return;
        setBusy('*');
        setNotice({ kind: 'warn', text: t('dock.waiting') });
        watch(ids, 600, 0);
      }, [queued, session, t, watch]);

      React.useEffect(() => {
        if (!session || queued.length === 0) return undefined;
        const onKeyDown = (event) => {
          if (!(event.metaKey || event.ctrlKey) || !event.shiftKey) return;
          if (event.key !== 'Enter') return;
          event.preventDefault();
          event.stopPropagation();
          void steer();
        };
        window.addEventListener('keydown', onKeyDown, true);
        return () => window.removeEventListener('keydown', onKeyDown, true);
      }, [queued, session, steer]);

      if (queued.length === 0 && !notice) return null;

      const rows = queued.slice(0, MAX_ROWS);
      const hidden = queued.length - rows.length;

      return h('div', { className: 'xs-sp-root', 'data-xs-steer-pass': 'dock' },
        h(Styles),
        queued.length > 0 ? h('span', { className: 'xs-sp-badge' },
          h(Bolt, { size: 12 }),
          fill(t('dock.title'), queued.length),
        ) : null,
        // One queued row needs no chip: its text may read the same as the
        // primary control, which looks like two identical buttons. The count
        // badge already says how many are waiting, so a single row is left to
        // the primary control only.
        queued.length > 1 ? h('div', { className: 'xs-sp-rows' },
          rows.map((item) => h('button', {
            key: item.id,
            type: 'button',
            className: 'xs-sp-chip',
            title: t('dock.rowHint'),
            disabled: busy !== null,
            onClick: () => void steer([item.id]),
          }, h('span', { className: 'xs-sp-chipText' }, excerptOf(item, t)))),
          hidden > 0 ? h('span', { className: 'xs-sp-more' }, fill(t('dock.more'), hidden)) : null,
        ) : null,
        queued.length > 0 ? h('button', {
          type: 'button',
          className: 'xs-sp-steer',
          title: t('dock.shortcut'),
          disabled: busy !== null,
          onClick: () => void steer(),
        }, h(Bolt, { size: 11 }), busy === '*' ? t('dock.steering') : t('dock.steerAll')) : null,
        queued.length > 0 ? h('span', { className: 'xs-sp-hint' }, t('dock.shortcut')) : null,
        notice ? h('span', { className: `xs-sp-notice xs-sp-notice-${notice.kind}` },
          notice.text,
          notice.action ? h('button', {
            type: 'button',
            className: 'xs-sp-force',
            onClick: (event) => {
              event.preventDefault();
              event.stopPropagation();
              notice.action.run();
            },
          }, notice.action.label) : null,
        ) : null,
      );
    }
    //#endregion

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'xs-steer-pass:dictionaries');
        const t = ctx.locale.bind(NS);

        ctx.effect(() => ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: DOCK_ID,
          order: 60,
          label: () => t('dock.label'),
          inject: (sessionId) => ({
            sessionId,
            api: {
              /**
               * Read lazily and defensively: the sessions service may mount
               * after this plugin, and the Cordis ctx proxy is the fallback
               * when the lookup name differs on a future build.
               */
              get sessions() {
                try {
                  return ctx.get('sessions') ?? ctx.sessions;
                } catch (error) {
                  return ctx.sessions;
                }
              },
              t,
            },
          }),
        }, SteerDock)), 'xs-steer-pass:dock');
      },
    };
  },
});
