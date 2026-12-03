import z from '@deepseek-ai/schemastery';

/** Identity helper: the tool registry accepts a plain definition object. */
const defineTool = (definition) => definition;

/**
 * Compile the author-facing parameter DSL into the raw object JSON Schema
 * that DSH projects into model-facing function definitions. Without this,
 * DeepSeek rejects the flat map with "Invalid schema for function ...".
 */
function compileParameters(spec) {
  const properties = {};
  const required = [];
  for (const [key, value] of Object.entries(spec)) {
    const schema = { ...value };
    if (schema.required === true) {
      required.push(key);
      delete schema.required;
    }
    properties[key] = schema;
  }
  const compiled = { type: 'object', properties };
  if (required.length > 0) compiled.required = required;
  return compiled;
}

/** Cordis plugin name. */
export const name = 'xs-stop-that-shit';

/** Services resolved before `apply` runs. */
export const inject = ['tools'];

/**
 * Guard configuration. `armed`, `mode` and `repeatLimit` are volatile so the
 * sidebar switch can flip them in place without restarting the plugin.
 */
export const Config = z.object({
  armed: z.boolean().default(false).volatile(),
  mode: z.string().default('block').volatile(),
  repeatLimit: z.number().default(3).volatile(),
  readOnly: z.boolean().default(false).volatile(),
});

const TOOL_NAME = 'stop_that_shit';

/** Tools that always mutate the workspace. */
const WRITE_TOOLS = Object.freeze([
  'write',
  'edit',
  'ops_edit_file',
  'multi_edit',
  'apply_patch',
  'create_file',
  'delete_file',
  'move_file',
  'rename_file',
  'vscode_write_file',
  'vscode_create_file',
  'vscode_replace_lines',
  'vscode_rename_file',
  'vscode_insert_text',
  'notebook_edit',
]);

/** Tools that may mutate the workspace depending on their command text. */
const SHELL_TOOLS = Object.freeze([
  'bash',
  'ops_bash',
  'bash_local',
  'shell',
  'exec',
  'bash_command',
  'vscode_exec',
  'vscode_terminal_run',
]);

/** Command shapes that write or destroy state. */
const SHELL_WRITE_PATTERN = /(^|[;&|]\s*)(rm|rmdir|mv|cp|mkdir|touch|chmod|chown|dd|truncate|tee|install|unlink|sed\s+-i|git\s+(commit|checkout|reset|clean|apply|stash|merge|rebase)|npm\s+(i|install|uninstall)|pnpm\s+(add|remove|install|update)|pip\s+install|yarn\s+(add|install))\b|>>?[^&|]/i;

/** Argument keys that carry a filesystem target. */
const PATH_KEYS = Object.freeze(['path', 'file_path', 'filePath', 'target', 'destination', 'dest', 'cwd', 'directory', 'folder']);

/** Fallback system-rule text used when the model asks what this guard is. */
const RULE_TEXT = [
  'STOP THAT SHIT — 任务边界守卫。',
  '判定顺序：1 当前要交付什么 2 已有能力够用吗 3 还剩什么具体缺口 4 这层防御起什么作用 5 结果验证完成了吗。',
  'S 范围膨胀：修一个问题顺手重构无关模块 —— 停下。必要的调用方、迁移、测试要一起做完。',
  'H 无用防御：没人读取的 checksum、为想象中的未来搭的兼容层 —— 停下。有效的保留，有害的修好。',
  'I 意图越界：说了只读审查就不要改文件。审查只报告问题，修改要授权。',
  'T 任务打转：没有新证据、没有新变化，读过测过审过的不要再来一遍。能回答当前问题就结束。',
].join('\n');

/** Per-session contract written by the tool. */
const contracts = new Map();

/** Per-session repeat ledger for task-thrashing detection. */
const repeats = new Map();

function sessionKey(agent) {
  if (agent === undefined || agent === null) return undefined;
  const id = agent.session?.id ?? agent.id;
  return id === undefined || id === null ? undefined : String(id);
}

function jsonKey(value) {
  try {
    return JSON.stringify(value ?? null);
  } catch {
    return String(value);
  }
}

function pickTarget(args) {
  if (args === undefined || args === null || typeof args !== 'object') return undefined;
  for (const key of PATH_KEYS) {
    const value = args[key];
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return undefined;
}

function normalizePath(value) {
  return String(value).replace(/\\/g, '/').replace(/\/+$/u, '').toLowerCase();
}

function insideScope(target, scopes) {
  if (scopes === undefined || scopes.length === 0) return true;
  const normalized = normalizePath(target);
  return scopes.some((scope) => {
    const prefix = normalizePath(scope);
    if (prefix.length === 0) return true;
    return normalized === prefix || normalized.startsWith(`${prefix}/`) || normalized.includes(prefix);
  });
}

function describeContract(contract) {
  if (contract === undefined) return '未设置任务契约（守卫按默认规则放行写操作）。';
  const parts = [];
  parts.push(`意图：${contract.intent === undefined || contract.intent === '' ? '（未声明）' : contract.intent}`);
  parts.push(`只读：${contract.readOnly === true ? '是（禁止写文件）' : '否'}`);
  if (Array.isArray(contract.scopes) && contract.scopes.length > 0) parts.push(`允许范围：${contract.scopes.join(' | ')}`);
  else parts.push('允许范围：不限路径（只按只读与打转规则判定）');
  if (contract.limit !== undefined) parts.push(`同参重复上限：${contract.limit}`);
  return parts.join('\n');
}

function statusOf(agent, config) {
  const key = sessionKey(agent);
  const contract = key === undefined ? undefined : contracts.get(key);
  return {
    armed: config.armed.get() === true,
    mode: String(config.mode.get() ?? 'block'),
    readOnly: config.readOnly.get() === true,
    repeatLimit: Number(config.repeatLimit.get() ?? 3),
    contract: describeContract(contract),
    rules: RULE_TEXT,
  };
}

function renderStatus(value) {
  const head = value.armed
    ? `STS 守卫已启用（模式 ${value.mode}${value.readOnly ? '，全局只读' : ''}）`
    : 'STS 守卫未启用。用侧边栏开关或 stop_that_shit 的 arm 动作打开。';
  return `${head}\n${value.contract}`;
}

/**
 * Register the contract tool and the pre-execute guard.
 * @param ctx - the plugin context.
 * @param config - validated plugin configuration.
 */
export function apply(ctx, config) {
  try {
    const settings = ctx.get('settings');
    if (settings !== undefined && settings !== null && typeof settings.configure === 'function') settings.configure({ auto: true });
  } catch {
    /* settings is optional; the guard still runs without a settings page */
  }

  const tool = defineTool({
    name: TOOL_NAME,
    description: [
      'Set, inspect, or clear the task-boundary contract of this session (STOP THAT SHIT guard).',
      'Use action="status" to read the current state, "review" to declare a read-only review (any file write is then blocked),',
      '"fix" to declare an editing contract (optionally narrowed to given paths), and "off" to clear this session contract.',
      'The sidebar switch controls the global armed flag; this tool controls the per-session contract.',
    ].join(' '),
    parameters: compileParameters({
      action: {
        type: 'string',
        required: true,
        description: 'status | review | fix | off',
      },
      intent: {
        type: 'string',
        description: 'One sentence describing what this task must deliver. Empty clears the recorded intent.',
      },
      scopes: {
        type: 'string',
        description: 'Comma- or space-separated path prefixes the task may touch. Empty means no path restriction.',
      },
      limit: {
        type: 'number',
        description: 'Maximum identical repeated calls before the guard blocks thrashing. 0 disables the check.',
      },
    }),
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['armed', 'mode', 'readOnly', 'repeatLimit', 'contract', 'rules'],
        properties: {
          armed: { type: 'boolean', description: 'Global guard state.' },
          mode: { type: 'string', description: 'block or audit.' },
          readOnly: { type: 'boolean', description: 'Global read-only flag.' },
          repeatLimit: { type: 'number', description: 'Configured identical-call limit.' },
          contract: { type: 'string', description: 'This session contract rendered as text.' },
          rules: { type: 'string', description: 'The judgment rules enforced by this guard.' },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderStatus(value) }],
    },
    execute: async (args, exec) => {
      const agent = exec?.agent;
      const key = sessionKey(agent);
      const action = String(args.action ?? 'status').toLowerCase();
      if (action === 'off') {
        if (key !== undefined) contracts.delete(key);
        return statusOf(agent, config);
      }
      if (action === 'review' || action === 'fix') {
        if (key !== undefined) {
          contracts.set(key, {
            intent: typeof args.intent === 'string' ? args.intent.trim() : '',
            readOnly: action === 'review',
            scopes: typeof args.scopes === 'string'
              ? args.scopes.split(/[,\s]+/u).map((entry) => entry.trim()).filter((entry) => entry.length > 0)
              : [],
            limit: typeof args.limit === 'number' ? args.limit : Number(config.repeatLimit.get() ?? 3),
          });
        }
        return statusOf(agent, config);
      }
      return statusOf(agent, config);
    },
  });

  ctx.effect(() => ctx.tools.register(tool), 'xs-stop-that-shit: contract tool');

  ctx.effect(() => ctx.on('tools/pre-execute', async (exec, next) => {
    if (config.armed.get() !== true) return next();
    if (exec.name === TOOL_NAME) return next();
    const key = sessionKey(exec.agent);
    const contract = key === undefined ? undefined : contracts.get(key);
    const globalReadOnly = config.readOnly.get() === true;
    const readOnly = globalReadOnly || contract?.readOnly === true;
    const mode = String(config.mode.get() ?? 'block');
    const limit = contract?.limit ?? Number(config.repeatLimit.get() ?? 3);

    if (readOnly) {
      const isWrite = WRITE_TOOLS.includes(exec.name);
      const shellCommand = SHELL_TOOLS.includes(exec.name) ? String(exec.arguments?.command ?? exec.arguments?.script ?? '') : '';
      const shellWrites = SHELL_TOOLS.includes(exec.name) && SHELL_WRITE_PATTERN.test(shellCommand);
      if (isWrite || shellWrites) {
        if (mode === 'audit') return next();
        return {
          kind: 'deny',
          reason: `STS: 当前是只读契约（${contract?.intent === undefined || contract.intent === '' ? '只读审查' : contract.intent}），"${exec.name}" 会改文件，未执行。先离开只读状态再动手。`,
          info: { name: 'STS_READONLY_VIOLATION', code: 'readonly-violation' },
        };
      }
    }

    const target = pickTarget(exec.arguments);
    if (target !== undefined && contract !== undefined && Array.isArray(contract.scopes) && contract.scopes.length > 0) {
      const writes = WRITE_TOOLS.includes(exec.name);
      if (writes && !insideScope(target, contract.scopes)) {
        if (mode === 'audit') return next();
        return {
          kind: 'deny',
          reason: `STS: 目标路径 "${target}" 不在本任务声明范围内（${contract.scopes.join(' | ')}）。要么把范围说清楚，要么停手。`,
          info: { name: 'STS_SCOPE_VIOLATION', code: 'scope-violation' },
        };
      }
    }

    if (limit > 0 && key !== undefined) {
      const ledgerKey = `${key}\u0000${exec.name}\u0000${jsonKey(exec.arguments)}`;
      const seen = (repeats.get(ledgerKey) ?? 0) + 1;
      repeats.set(ledgerKey, seen);
      if (seen > limit) {
        if (mode === 'audit') return next();
        return {
          kind: 'deny',
          reason: `STS: "${exec.name}" 用完全相同的参数已经调用 ${seen - 1} 次，没有新信息。换参数、换手段，或者收尾。`,
          info: { name: 'STS_THRASHING', code: 'task-thrashing' },
        };
      }
    }

    return next();
  }), 'xs-stop-that-shit: guard');
}
