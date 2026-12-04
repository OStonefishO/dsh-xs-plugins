/**
 * Host half of the developer-diary bundle.
 *
 * Owns the durable diary graph (`$DSH_HOME/dev-diary/diary.json`), the agent tool
 * that records into it, the dynamic prompt context that tells the model whether
 * recording is on, and the small JSON HTTP surface the browser workbench reads.
 */
import { promises as fsp } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

/** Cordis plugin name. */
export const name = 'xs-dev-diary';

/** Services resolved before `apply` runs. */
export const inject = ['tools'];

const ROUTE_PATH = '/xs-dev-diary/api';
const ROUTE_SHOT = '/xs-dev-diary/shot';
const STORE_FILE = 'diary.json';
const MAX_SHOT_BYTES = 16 * 1024 * 1024;
const SHOT_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
};
const MAX_BODY_BYTES = 1_000_000;
const MAX_NODES = 4000;

const KINDS = ['feature', 'design', 'flow', 'decision', 'tool', 'sketch', 'shot', 'result', 'issue', 'note'];
const KIND_LABEL = {
  feature: '核心功能',
  design: '设计思路',
  flow: '后续流程',
  decision: '取舍决定',
  tool: '工具',
  sketch: '设计草图',
  shot: '结果截图',
  result: '验证结果',
  issue: '问题',
  note: '笔记',
};
const STATUSES = ['idea', 'doing', 'done', 'parked'];
const RELATIONS = ['contains', 'depends', 'explains', 'produces', 'extends', 'blocks', 'related'];

/** Synchronous mirror of the store, so the prompt context can render without I/O. */
let cachedState = emptyState();
let cacheReady = false;
let writeChain = Promise.resolve();

function nowIso() {
  return new Date().toISOString();
}

function storeDir() {
  const home = process.env.DSH_HOME && process.env.DSH_HOME.length > 0
    ? process.env.DSH_HOME
    : path.join(homedir(), '.dsh');
  return path.join(home, 'dev-diary');
}

function storePath() {
  return path.join(storeDir(), STORE_FILE);
}

function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function textOf(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function toList(value) {
  if (Array.isArray(value)) return value.map((entry) => textOf(String(entry))).filter(Boolean).slice(0, 40);
  const text = textOf(value);
  if (text.length === 0) return [];
  return text.split(/[,，;；\n]+/u).map((entry) => entry.trim()).filter(Boolean).slice(0, 40);
}

function toShots(value) {
  if (Array.isArray(value)) {
    return value
      .map((entry) => {
        if (typeof entry === 'string') return { path: entry.trim(), caption: '' };
        if (entry && typeof entry === 'object') return { path: textOf(entry.path), caption: textOf(entry.caption) };
        return null;
      })
      .filter((entry) => entry && entry.path.length > 0)
      .slice(0, 24);
  }
  return toList(value).map((entry) => {
    const [shotPath, ...rest] = entry.split('|');
    return { path: shotPath.trim(), caption: rest.join('|').trim() };
  }).filter((entry) => entry.path.length > 0).slice(0, 24);
}

function emptyState() {
  return { version: 1, updatedAt: nowIso(), settings: { recording: false }, nodes: [], edges: [] };
}

function normalizeState(raw) {
  const base = emptyState();
  if (!raw || typeof raw !== 'object') return base;
  const nodes = Array.isArray(raw.nodes) ? raw.nodes.filter((node) => node && typeof node === 'object' && typeof node.id === 'string') : [];
  const edges = Array.isArray(raw.edges)
    ? raw.edges.filter((edge) => edge && typeof edge === 'object' && typeof edge.from === 'string' && typeof edge.to === 'string')
    : [];
  return {
    version: 1,
    updatedAt: textOf(raw.updatedAt) || base.updatedAt,
    settings: { recording: raw.settings?.recording === true },
    nodes: nodes.map((node) => ({
      id: node.id,
      kind: KINDS.includes(node.kind) ? node.kind : 'note',
      title: textOf(node.title) || '未命名节点',
      body: typeof node.body === 'string' ? node.body : '',
      status: STATUSES.includes(node.status) ? node.status : 'done',
      tags: Array.isArray(node.tags) ? node.tags.filter((tag) => typeof tag === 'string') : [],
      tools: Array.isArray(node.tools) ? node.tools.filter((tool) => typeof tool === 'string') : [],
      shots: toShots(node.shots),
      createdAt: textOf(node.createdAt) || nowIso(),
      updatedAt: textOf(node.updatedAt) || textOf(node.createdAt) || nowIso(),
      source: node.source && typeof node.source === 'object' ? node.source : {},
      ...(typeof node.deletedAt === 'string' ? { deletedAt: node.deletedAt } : {}),
    })),
    edges: edges.map((edge) => ({
      id: typeof edge.id === 'string' ? edge.id : newId('e'),
      from: edge.from,
      to: edge.to,
      relation: RELATIONS.includes(edge.relation) ? edge.relation : 'related',
      ...(typeof edge.branchFrom === 'string' && edge.branchFrom.length > 0 ? { branchFrom: edge.branchFrom } : {}),
    })),
  };
}

async function readStateFromDisk() {
  try {
    const raw = await fsp.readFile(storePath(), 'utf8');
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    if (error && error.code === 'ENOENT') return emptyState();
    return emptyState();
  }
}

async function persist(state) {
  const next = normalizeState(state);
  next.updatedAt = nowIso();
  if (next.nodes.length > MAX_NODES) {
    next.nodes.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    const dropped = new Set(next.nodes.slice(0, next.nodes.length - MAX_NODES).map((node) => node.id));
    next.nodes = next.nodes.filter((node) => !dropped.has(node.id));
    next.edges = next.edges.filter((edge) => !dropped.has(edge.from) && !dropped.has(edge.to));
  }
  await fsp.mkdir(storeDir(), { recursive: true });
  const target = storePath();
  const temp = `${target}.${process.pid}.tmp`;
  await fsp.writeFile(temp, JSON.stringify(next, null, 2), 'utf8');
  await fsp.rename(temp, target);
  cachedState = next;
  cacheReady = true;
  return next;
}

/** Serialize every read-modify-write against the single store file. */
function mutate(operation) {
  const run = async () => {
    const current = cacheReady ? cachedState : await readStateFromDisk();
    const result = await operation(current);
    const state = result && result.state ? result.state : current;
    const saved = await persist(state);
    return result ? { ...result, state: saved } : { state: saved };
  };
  const queued = writeChain.then(run, run);
  writeChain = queued.then(() => undefined, () => undefined);
  return queued;
}

function relativeTime(iso) {
  const then = Date.parse(iso);
  if (!Number.isFinite(then)) return '';
  const delta = Date.now() - then;
  if (delta < 60_000) return '刚刚';
  if (delta < 3_600_000) return `${Math.floor(delta / 60_000)} 分钟前`;
  if (delta < 86_400_000) return `${Math.floor(delta / 3_600_000)} 小时前`;
  return `${Math.floor(delta / 86_400_000)} 天前`;
}

function countByKind(state) {
  const counts = {};
  for (const node of state.nodes) counts[node.kind] = (counts[node.kind] ?? 0) + 1;
  return counts;
}

function renderSummary(state) {
  const counts = countByKind(state);
  const parts = KINDS.filter((kind) => counts[kind] > 0).map((kind) => `${KIND_LABEL[kind]} ${counts[kind]}`);
  const head = `开发者日记：${state.nodes.length} 个节点 / ${state.edges.length} 条连线；录制${state.settings.recording ? '已开启' : '已关闭'}。`;
  const trail = parts.length > 0 ? `分布：${parts.join('，')}。` : '还没有任何节点。';
  const recent = state.nodes
    .slice()
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 5)
    .map((node) => `· [${KIND_LABEL[node.kind] ?? node.kind}] ${node.title}（${relativeTime(node.createdAt)}）`)
    .join('\n');
  return recent.length > 0 ? `${head}\n${trail}\n最近：\n${recent}` : `${head}\n${trail}`;
}

function buildPromptContext() {
  if (!cacheReady) return '';
  const state = cachedState;
  if (state.settings.recording !== true) return '';
  const counts = countByKind(state);
  const distribution = KINDS.filter((kind) => counts[kind] > 0).map((kind) => `${KIND_LABEL[kind]}×${counts[kind]}`).join('、');
  const recent = state.nodes
    .slice()
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 6)
    .map((node) => `- [${node.kind}] ${node.title}`)
    .join('\n');
  return [
    '开发者日记录制中（用户已在该插件里勾选开关）。',
    '每完成一段有意义的开发工作，就调用 `dev_diary` 工具把这段工作写进日记：核心功能（feature）、核心设计（design）、设计思路（design/decision）、后续流程（flow）、设计草图（sketch）、结果截图（shot）、用到的工具（tool）、验证结果（result）、踩到的问题（issue）。',
    '一条记录要能独立看懂：标题写清做了什么；body 写设计动机、关键参数、取舍与下一步；shots 写截图或草图的绝对路径；tools 写实际用到的工具与版本；parentId 指向它上一层的节点，links 用 `节点id:关系` 关联其它节点。',
    '不要为无信息量的动作建节点（读文件、列目录、重试同一条命令）。一次真实进展最多一到两个节点。',
    `当前日记：${state.nodes.length} 个节点，${state.edges.length} 条连线${distribution.length > 0 ? `（${distribution}）` : ''}。`,
    recent.length > 0 ? `最近节点：\n${recent}` : '',
    '节点 id 可用 `dev_diary action="list"` 查看。',
  ].filter((line) => line.length > 0).join('\n');
}

function addNode(state, input, source) {
  const title = textOf(input.title);
  if (title.length === 0) throw new Error('add 需要 title');
  const timestamp = nowIso();
  const node = {
    id: newId('n'),
    kind: KINDS.includes(input.kind) ? input.kind : 'note',
    title: title.slice(0, 160),
    body: typeof input.body === 'string' ? input.body.slice(0, 8000) : '',
    status: STATUSES.includes(input.status) ? input.status : 'done',
    tags: toList(input.tags),
    tools: toList(input.tools),
    shots: toShots(input.shots),
    createdAt: timestamp,
    updatedAt: timestamp,
    source,
  };
  state.nodes.push(node);
  if (textOf(input.parentId).length > 0 && state.nodes.some((entry) => entry.id === input.parentId)) {
    state.edges.push({ id: newId('e'), from: input.parentId, to: node.id, relation: 'contains' });
  }
  const links = Array.isArray(input.links) ? input.links : toList(input.links);
  for (const entry of links) {
    const [rawTarget, rawRelation] = String(entry).split(':');
    const target = textOf(rawTarget);
    if (target.length === 0 || !state.nodes.some((existing) => existing.id === target)) continue;
    const relation = RELATIONS.includes(textOf(rawRelation)) ? textOf(rawRelation) : 'related';
    if (state.edges.some((edge) => edge.from === node.id && edge.to === target && edge.relation === relation)) continue;
    state.edges.push({ id: newId('e'), from: node.id, to: target, relation });
  }
  return node;
}

function removeNode(state, id) {
  const before = state.nodes.length;
  state.nodes = state.nodes.filter((node) => node.id !== id);
  state.edges = state.edges.filter((edge) => edge.from !== id && edge.to !== id);
  return before !== state.nodes.length;
}

function clipBody(text, limit = 96) {
  const flat = String(text ?? '').replace(/\s+/gu, ' ').trim();
  return flat.length > limit ? `${flat.slice(0, limit)}…` : flat;
}

function describeNode(state, node) {
  const outgoing = state.edges.filter((edge) => edge.from === node.id);
  const incoming = state.edges.filter((edge) => edge.to === node.id);
  const lines = [
    `${node.id} [${KIND_LABEL[node.kind] ?? node.kind}] ${node.title}`,
    node.body.length > 0 ? `  ${clipBody(node.body, 220)}` : '',
    node.tags.length > 0 ? `  tags: ${node.tags.join(', ')}` : '',
    node.tools.length > 0 ? `  tools: ${node.tools.join(', ')}` : '',
    node.shots.length > 0 ? `  shots: ${node.shots.map((shot) => shot.path).join(', ')}` : '',
    outgoing.length + incoming.length > 0 ? `  连线: ${incoming.length} 入 / ${outgoing.length} 出` : '',
  ];
  return lines.filter(Boolean).join('\n');
}

function toolResult(state, summary, extra) {
  return {
    ok: true,
    summary,
    recording: state.settings.recording === true,
    total: state.nodes.length,
    edges: state.edges.length,
    ...extra,
  };
}

/**
 * Compile the author-facing parameter DSL into the raw object JSON Schema
 * that DSH projects to the model. `ctx.tools.register` does not compile it
 * for us: passing a flat `{ field: { type, description } }` map through would
 * reach DeepSeek as an invalid function schema (e.g. `at '/title': ... is
 * not of type "string"`).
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

function buildTool() {
  return {
    name: 'dev_diary',
    description: [
      'Read and write the developer diary (开发者日记): a knowledge graph of features, designs, flows, screenshots, tools and results for this project.',
      'When recording is on, call action="add" after each meaningful piece of development work so the graph keeps the reason, the parameters and the evidence, not just the file names.',
      'Actions: status | add | link | record | list | update | remove. `add` needs `title`; `parentId` nests under an existing node; `links` uses "nodeId:relation" pairs; `shots` takes image paths.',
    ].join(' '),
    parameters: compileParameters({
      action: {
        type: 'string',
        required: true,
        description: 'status | add | link | record | list | update | remove',
      },
      title: { type: 'string', description: 'Node title: what was built, decided or observed.' },
      body: { type: 'string', description: 'Detail: motivation, key parameters, tradeoffs, next step.' },
      kind: { type: 'string', description: 'feature | design | flow | decision | tool | sketch | shot | result | issue | note' },
      status: { type: 'string', description: 'idea | doing | done | parked (default done).' },
      tags: { type: 'string', description: 'Comma-separated tags.' },
      tools: { type: 'string', description: 'Comma-separated tools, libraries or versions actually used.' },
      shots: { type: 'string', description: 'Comma-separated image paths, optionally "path|caption".' },
      parentId: { type: 'string', description: 'Existing node id this one belongs under.' },
      links: { type: 'string', description: 'Comma-separated "nodeId:relation"; relation = contains | depends | explains | produces | extends | blocks | related.' },
      id: { type: 'string', description: 'Target node id for update/remove/link.' },
      to: { type: 'string', description: 'Second node id for link.' },
      relation: { type: 'string', description: 'Relation for link (default related).' },
      on: { type: 'boolean', description: 'record: true turns recording on, false off.' },
      limit: { type: 'number', description: 'list: how many nodes, default 12.' },
      query: { type: 'string', description: 'list: filter by text in title/body/tags.' },
    }),
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        required: ['ok', 'summary', 'recording', 'total', 'edges'],
        properties: {
          ok: { type: 'boolean', description: 'Whether the operation succeeded.' },
          summary: { type: 'string', description: 'Human-readable result for the diary.' },
          recording: { type: 'boolean', description: 'Whether recording is now on.' },
          total: { type: 'number', description: 'Node count after the operation.' },
          edges: { type: 'number', description: 'Edge count after the operation.' },
        },
      },
      render: (_args, value) => [{ type: 'text', text: String(value?.summary ?? '') }],
    },
    execute: async (args, exec) => {
      const agent = exec?.agent;
      const action = textOf(args?.action).toLowerCase() || 'status';
      const source = {
        sessionId: agent?.session?.id === undefined ? '' : String(agent.session.id),
        sessionTitle: textOf(agent?.session?.title),
        cwd: textOf(agent?.session?.cwd),
      };
      return runAction(action, args ?? {}, source);
    },
  };
}

async function runAction(action, args, source) {
  if (action === 'status') {
    const state = cacheReady ? cachedState : await readStateFromDisk();
    return toolResult(state, renderSummary(state));
  }
  if (action === 'record') {
    const on = args.on === true;
    const result = await mutate((state) => {
      state.settings.recording = on;
      return { state, note: on ? '录制已开启' : '录制已关闭' };
    });
    return toolResult(result.state, `开发者日记${on ? '开始录制' : '停止录制'}。${renderSummary(result.state)}`);
  }
  if (action === 'add') {
    const before = cacheReady ? cachedState : await readStateFromDisk();
    if (before.settings.recording !== true) {
      return toolResult(before, '录制已关闭，本次没有写入开发者日记。需要记录请先在胶囊下拉里打开「记录」开关。');
    }
    const result = await mutate((state) => {
      const node = addNode(state, args, source);
      return { state, node };
    });
    const node = result.node;
    return toolResult(result.state, `已记入开发者日记：${describeNode(result.state, node)}\n${renderSummary(result.state)}`);
  }
  if (action === 'list') {
    const state = cacheReady ? cachedState : await readStateFromDisk();
    const limit = Number.isFinite(Number(args.limit)) ? Math.max(1, Math.min(60, Number(args.limit))) : 12;
    const query = textOf(args.query).toLowerCase();
    const nodes = state.nodes
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .filter((node) => {
        if (textOf(args.kind).length > 0 && node.kind !== textOf(args.kind)) return false;
        if (query.length === 0) return true;
        return `${node.title}\n${node.body}\n${node.tags.join(' ')}`.toLowerCase().includes(query);
      })
      .slice(0, limit);
    const body = nodes.map((node) => `· ${node.id} [${KIND_LABEL[node.kind] ?? node.kind}] ${node.title}（${relativeTime(node.createdAt)}）`).join('\n');
    return toolResult(state, `${renderSummary(state)}\n\n节点：\n${body.length > 0 ? body : '（没有匹配的节点）'}`);
  }
  if (action === 'link') {
    const from = textOf(args.id) || textOf(args.from);
    const to = textOf(args.to);
    const relation = RELATIONS.includes(textOf(args.relation)) ? textOf(args.relation) : 'related';
    const result = await mutate((state) => {
      if (!state.nodes.some((node) => node.id === from)) throw new Error(`找不到节点 ${from}`);
      if (!state.nodes.some((node) => node.id === to)) throw new Error(`找不到节点 ${to}`);
      state.edges = state.edges.filter((edge) => !(edge.from === from && edge.to === to && edge.relation === relation));
      state.edges.push({ id: newId('e'), from, to, relation });
      return { state };
    });
    return toolResult(result.state, `已连线 ${from} → ${to}（${relation}）。`);
  }
  if (action === 'update') {
    const id = textOf(args.id);
    const result = await mutate((state) => {
      const node = state.nodes.find((entry) => entry.id === id);
      if (!node) throw new Error(`找不到节点 ${id}`);
      if (typeof args.title === 'string' && textOf(args.title).length > 0) node.title = textOf(args.title).slice(0, 160);
      if (typeof args.body === 'string') node.body = args.body.slice(0, 8000);
      if (KINDS.includes(args.kind)) node.kind = args.kind;
      if (STATUSES.includes(args.status)) node.status = args.status;
      if (args.tags !== undefined) node.tags = toList(args.tags);
      if (args.tools !== undefined) node.tools = toList(args.tools);
      if (args.shots !== undefined) node.shots = toShots(args.shots);
      node.updatedAt = nowIso();
      return { state, node };
    });
    return toolResult(result.state, `已更新节点：${describeNode(result.state, result.node)}`);
  }
  if (action === 'remove') {
    const id = textOf(args.id);
    const result = await mutate((state) => {
      const removed = removeNode(state, id);
      if (!removed) throw new Error(`找不到节点 ${id}`);
      return { state };
    });
    return toolResult(result.state, `已删除节点 ${id}。${renderSummary(result.state)}`);
  }
  throw new Error(`未知 action：${action}`);
}

/** Append one line per HTTP request so a silent browser fetch is diagnosable. */
function logRequest(facts) {
  const line = `${JSON.stringify({ ...facts, at: nowIso() })}\n`;
  fsp.mkdir(storeDir(), { recursive: true })
    .then(() => fsp.appendFile(path.join(storeDir(), 'requests.log'), line, 'utf8'))
    .catch(() => undefined);
}

/** Record how the Host half wired itself up, so a stale route is diagnosable. */
function diagnostic(facts) {
  const body = JSON.stringify({ ...facts, at: nowIso() }, null, 2);
  fsp.mkdir(storeDir(), { recursive: true })
    .then(() => fsp.writeFile(path.join(storeDir(), 'host-state.json'), body, 'utf8'))
    .catch(() => undefined);
}

function jsonResponse(res, status, value) {
  const body = Buffer.from(JSON.stringify(value), 'utf8');
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('content-length', String(body.length));
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error('请求体过大'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/** Map one UI operation onto the same store the agent tool uses. */
function dispatch(op, payload) {
  switch (op) {
    case 'record':
      return mutate((state) => {
        state.settings.recording = payload.on === true;
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'add':
      return mutate((state) => {
        const fromWorkbench = textOf(payload.origin) === 'workbench';
        if (!fromWorkbench && state.settings.recording !== true) {
          throw new Error('录制已关闭：未写入开发者日记');
        }
        const node = addNode(state, payload, {
          sessionId: textOf(payload.sessionId),
          sessionTitle: textOf(payload.sessionTitle) || '工作台手动记录',
          cwd: '',
        });
        return { state, nodeId: node.id };
      }).then((result) => ({ state: result.state, nodeId: result.nodeId }));
    case 'update':
      return mutate((state) => {
        const node = state.nodes.find((entry) => entry.id === textOf(payload.id));
        if (!node) throw new Error('找不到节点');
        if (typeof payload.title === 'string' && textOf(payload.title).length > 0) node.title = textOf(payload.title).slice(0, 160);
        if (typeof payload.body === 'string') node.body = payload.body.slice(0, 8000);
        if (KINDS.includes(payload.kind)) node.kind = payload.kind;
        if (STATUSES.includes(payload.status)) node.status = payload.status;
        if (payload.tags !== undefined) node.tags = toList(payload.tags);
        if (payload.tools !== undefined) node.tools = toList(payload.tools);
        if (payload.shots !== undefined) node.shots = toShots(payload.shots);
        node.updatedAt = nowIso();
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'remove':
      return mutate((state) => {
        const node = state.nodes.find((entry) => entry.id === textOf(payload.id));
        if (node) node.deletedAt = nowIso();
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'restore':
      return mutate((state) => {
        const node = state.nodes.find((entry) => entry.id === textOf(payload.id));
        if (node) delete node.deletedAt;
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'purge':
      return mutate((state) => {
        removeNode(state, textOf(payload.id));
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'link':
      return mutate((state) => {
        const from = textOf(payload.from);
        const to = textOf(payload.to);
        const relation = RELATIONS.includes(textOf(payload.relation)) ? textOf(payload.relation) : 'related';
        if (!state.nodes.some((node) => node.id === from) || !state.nodes.some((node) => node.id === to)) throw new Error('节点不存在');
        if (!state.edges.some((edge) => edge.from === from && edge.to === to && edge.relation === relation)) {
          const branchFrom = textOf(payload.branchFrom);
          state.edges.push({
            id: newId('e'),
            from,
            to,
            relation,
            ...(branchFrom.length > 0 ? { branchFrom } : {}),
          });
        }
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'unlink':
      return mutate((state) => {
        state.edges = state.edges.filter((edge) => edge.id !== textOf(payload.id));
        return { state };
      }).then((result) => ({ state: result.state }));
    case 'log':
      return Promise.resolve().then(async () => {
        const line = `${nowIso()}\t${textOf(payload.message).slice(0, 400)}\n${String(payload.stack ?? '').slice(0, 4000)}\n\n`;
        try {
          await fsp.mkdir(storeDir(), { recursive: true });
          await fsp.appendFile(path.join(storeDir(), 'errors.log'), line, 'utf8');
        } catch {
          /* diagnostics must never break the page */
        }
        return { logged: true };
      });
    default:
      throw new Error(`未知操作：${op}`);
  }
}

/**
 * Register the tool, the prompt context and the HTTP surface.
 * @param ctx - the plugin context.
 */
export function apply(ctx) {
  const tool = buildTool();
  ctx.effect(() => ctx.tools.register(tool), 'xs-dev-diary: diary tool');

  const prompt = ctx.get('systemPrompt');
  if (prompt !== undefined && prompt !== null) {
    ctx.effect(() => prompt.context({
      name: 'xs-dev-diary',
      order: 61,
      text: () => buildPromptContext(),
    }), 'xs-dev-diary: prompt context');
  }

  cacheReady = false;
  readStateFromDisk().then((state) => {
    cachedState = state;
    cacheReady = true;
  }).catch(() => {
    cachedState = emptyState();
    cacheReady = true;
  });

  // The browser HTTP carrier is injected later than apply, so the routes are
  // registered from a dedicated webServer scope instead of a plain ctx.get().

  const handler = async (req, res) => {
    try {
      logRequest({
        method: String(req.method ?? ''),
        url: String(req.url ?? ''),
        origin: String(req.headers?.origin ?? ''),
        referer: String(req.headers?.referer ?? '').slice(0, 100),
        ua: String(req.headers?.['user-agent'] ?? '').slice(0, 80),
      });
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.setHeader('allow', 'GET, POST, OPTIONS');
        res.end();
        return;
      }
      if (req.method === 'GET') {
        const state = cacheReady ? cachedState : await readStateFromDisk();
        jsonResponse(res, 200, { ok: true, state });
        return;
      }
      if (req.method === 'POST') {
        let payload;
        try {
          payload = JSON.parse(await readBody(req));
        } catch (error) {
          jsonResponse(res, 400, { ok: false, error: `请求解析失败：${String(error?.message ?? error)}` });
          return;
        }
        const op = textOf(payload?.op);
        try {
          const result = await dispatch(op, payload ?? {});
          jsonResponse(res, 200, { ok: true, ...result });
        } catch (error) {
          jsonResponse(res, 200, { ok: false, error: String(error?.message ?? error), state: cacheReady ? cachedState : undefined });
        }
        return;
      }
      res.statusCode = 405;
      res.setHeader('allow', 'GET, POST, OPTIONS');
      res.end();
    } catch (error) {
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('content-type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify({ ok: false, error: String(error?.message ?? error) }));
    }
  };

  const shotHandler = async (req, res) => {
    try {
      const requestUrl = new URL(String(req.url ?? '/'), 'http://127.0.0.1');
      const target = requestUrl.searchParams.get('path') ?? '';
      const type = SHOT_TYPES[path.extname(target).toLowerCase()];
      if (target.length === 0 || type === undefined) {
        res.statusCode = 400;
        res.end('unsupported image path');
        return;
      }
      const data = await fsp.readFile(target);
      if (data.length > MAX_SHOT_BYTES) {
        res.statusCode = 413;
        res.end('image too large');
        return;
      }
      res.statusCode = 200;
      res.setHeader('content-type', type);
      res.setHeader('cache-control', 'private, max-age=120');
      res.setHeader('content-length', String(data.length));
      res.end(data);
    } catch {
      res.statusCode = 404;
      res.end('not found');
    }
  };

  ctx.inject(['webServer'], (webCtx) => {
    const webServer = webCtx.webServer;
    let origin = '';
    try {
      origin = String(webServer.getOrigin());
    } catch (error) {
      origin = `unavailable: ${String(error?.message ?? error)}`;
    }
    diagnostic({ webServer: true, origin, route: ROUTE_PATH, shot: ROUTE_SHOT });
    webCtx.effect(() => webServer.register({ kind: 'exact', path: ROUTE_PATH, handler }), 'xs-dev-diary: http route');
    webCtx.effect(() => webServer.register({ kind: 'exact', path: ROUTE_SHOT, handler: shotHandler }), 'xs-dev-diary: shot route');
  });
}
