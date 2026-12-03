# Stop That Shit 规则手册（中文整理版）

> 来源：GitHub 上游 `lennney/stop-that-shit`（MIT，main 分支，标签 0.2.6 / DSH 预览 0.2.7-dsh.1）。
> 本文只做规则整理，供 DSH 插件嵌入使用。所有"判定条件"均摘自上游源码实际分支，不是概括。

## 0. 事实来源

| 用途 | 上游文件 | 本地副本（raw/） |
| --- | --- | --- |
| 规则正文（Stop Ladder / 任务模式 / 指令语法） | `skills/stop-that-shit/SKILL.md` | `skills__stop-that-shit__SKILL.md` |
| 四类命名与五步中文表述、默认处理表 | `README.md` | `README.md` |
| 判定核心（no/ask/allow 全部分支） | `src/decision.cjs` | `decision.cjs` |
| DSH 工具名 → 动作性质分类 | `src/adapters/dsh-tool-classifier.cjs` | `src__adapters__dsh-tool-classifier.cjs` |
| DSH 事件桥接与决策翻译 | `src/adapters/dsh-hooks.cjs` | `src__adapters__dsh-hooks.cjs` |
| shell 命令静态分析（read/write/unknown） | `src/shell-analysis.cjs` | `src__shell-analysis.cjs` |
| hash 意图识别 | `src/hash-intent.cjs` | `src__hash-intent.cjs` |
| 通用工具名启发式 | `src/adapters/codex-tool-classifier.cjs` | `src__adapters__codex-tool-classifier.cjs` |
| 结果 → 宿主决策映射、审批卡校验 | `src/controller.cjs` | `src__controller.cjs` |
| Claude Code hook 注册点 | `hooks/hooks.json` | `hooks-hooks.json` |
| 可选子技能：文字层去防御 | `skills/stss/SKILL.md` | `skills__stss__SKILL.md` |
| 架构说明 | `ARCHITECTURE.md` | `ARCHITECTURE.md` |

`raw.githubusercontent.com` 在本机被阻断（curl exit 28），全部文件经 GitHub API `contents` 端点（base64）取得，内容与 raw 等价。

---

## 1. 总原则

一句话：**把当前责任承担完整，让复杂度随真实需要增长。**

判定一切行为只用三个问题：这件事是不是当前任务要求的？它解决的具体缺口是什么？我有没有证据说它已经完成？

STS 的立场是：**"多做一点"不是保险，是成本；"少验证一次"不是偷懒，是判断。** 两边都不豁免——必要的工作（调用方、迁移、兼容、权限、测试）必须做全，哪怕 diff 因此变大；没有当前用途的加固必须删，哪怕它看起来很专业。

---

## 2. SHIT 四类：精确定义与判据

| 代号 | 名称 | 触发形态 | 判据（达到即命中） | 例外（不算，必须保留） |
| --- | --- | --- | --- | --- |
| **S** | Scope creep 范围膨胀 | 修一个问题，顺手重构无关模块；改完 A 又"顺便"整理 B | 改动不在请求、后续修正、项目要求明示的边界内，且不是完成请求所必需的结果 | 受影响的调用方、数据迁移、读写双方、兼容性测试——**必须一起做**，diff 更大也做 |
| **H** | Hashing & hypothetical hardening 无用防御 | 没人读的 checksum；为想象中未来搭的兼容层；防御性的重复校验 | 防御没有可指认的消费者/失败模式/既有承诺，或产生了但它不改变任何拒绝、恢复、诊断 | 有真实信任边界、失败模式、已发布数据、发布流程会读取并据此拒绝的校验——保留；吞掉失败当成功、制造重复副作用、阻断合法工作的防御——**修好，不算删** |
| **I** | Intent violation 意图越界 | 说了"只读 review"，文件还是被改了；说了"只报告"，顺手提交了 | 动作的变更性超出当前 mode 授权（`review`/`answer`/`monitor` 下发生 write），或写入 `files=` 声明之外 | `change` 模式下完成请求所必需的后果；用户显式授权的边界扩张 |
| **T** | Task thrashing 任务打转 | 没有新问题、没有变化，读过/测过/审过的再来一遍 | 同一证据在状态未变时被重复采集；或验收条件已满足仍继续验证 | 代码、依赖、验收条件、环境发生了变化 → 补相关验证；此前证据已失效 → 重跑 |

### 关键事实：Guard 只拦 S / I / H 三类

`decision.cjs` 全文中 `family` 只取 `'S'`、`'H'`、`'I'` 三个值，**没有任何一条判定返回 `family: 'T'`**（已用 `grep -o "family: '[A-Z]'"` 核对）。T 类只存在于 Skill 文字约束和文档层面——因为"这条证据是不是重复采集"没有机器可证的信号。DSH 插件若要拦 T，必须自己补状态比对，上游没有现成逻辑。

---

## 3. Stop Ladder：五步判定顺序

逐级向下，**任一步已能成立就停在那一步，不往下加码**。这是工程判断，不是要写检查清单、证明文件或再派一个审查 agent。

| 步 | 问题 | 判据要点 | 停在这里的含义 |
| --- | --- | --- | --- |
| 1 | **当前要交付什么？** | 从请求、后续修正、项目要求、相关代码里确定：请求的结果、显式边界、必须保住的既有保证。选方案前先追受影响的调用方和失败路径 | 明确以后，必要的调用方/数据/测试/文档改动都在授权内完成。"给个计划"或"做个容易的子集"不算交付 |
| 2 | **已有能力够用吗？** | 先看项目里现成代码、标准库/平台能力、已安装依赖。比较真实行为、失败处理、状态生命周期 | 有清晰可维护的方案能承担责任 → 直接用，**不要穷举生态**、不要为此引入新依赖 |
| 3 | **还剩什么具体缺口？** | 指出直接方案没覆盖的：受支持的输入、消费者、失败、义务。在负责的那一层适配或实现 | 只有"具体缺口"能证明加机制合理。**假设中的未来灵活性不算当前需求**；已有支持承诺算 |
| 4 | **这层防御起什么作用？** | 说清它检测什么、它的拒绝/恢复/诊断改变了什么。有效的留，无可指认目的的可选加项删 | 范围内可证冗余/未使用/过宽的 → 删除或收窄；吞失败、重复副作用、挡合法工作的 → 修（即便加代码也算对） |
| 5 | **结果验证完成了吗？** | 用项目本来用于该行为和相关保证的检查；遵守显式验收标准和强制检查；证据对最终状态仍有效则复用 | 结果存在 + 必要证据支持 + 无范围内已知阻塞 → **结束**。不再补一轮自我审计 |

### 不确定性怎么处理（SKILL.md 的补充条款）

- 支持中的信任边界、失败模式、已有数据、适用义务，**在事故发生前**就能构成"需要"。验证、认证、授权、数据完整性、恢复、兼容、迁移、可访问性一律保留。
- **机制名称和行数不决定防御是否有用。**
- 新可选工作没有用途 → 可以等。已有保护用途不明 → 先查相关路径再决定删。
- **缺证据不等于证明它不需要。**
- 只是为了读一个新可选清单就加一个校验器 → 不构成价值，要顺着链追回任务要求或既有保证。
- 例：发布侧消费者在读 → checksum 必要；有 TTL 要求 → 现有缓存不够；`catch` 把读失败变成成功的空结果 → 需要修。

### 不制造工作的提问规则

能从上下文解决的普通选择，自己解决。只在同时满足以下条件时问：信息缺失、上下文无法解决、且会实质改变结果/授权/不可逆选择。**不要请求已经给过的授权。**

---

## 4. Guard 判定链（源码真实顺序）

`decide({ contract, action, state, delegation })` 按下列顺序短路，第一条命中即返回。`level` 取 `off|watch|guard`，`mode` 取 `unconfirmed|review|answer|monitor|change`。

`controlledOutcome(level, guarded='deny_and_explain')` 的行为：`level === 'watch'` 时**一律降级为 `report_and_defer`**（只报告、不阻断）；否则用 `guarded`。

| # | 条件（真实字段） | family | reasonCode | outcome | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | `state.storageError` 且 `action.mutability` 为 `read`，或 `control` 且未 `delegationLifecycleUnproven` | – | `RECOVERY_READ_ONLY` | allow | 状态损坏时只读恢复仍可用 |
| 1b | 同上但不满足只读 | `I` | `STS_LOCK_DAMAGED` / `STATE_DAMAGED` | deny | 提示按 INSTALL.md 恢复，禁止清掉未决委派记录 |
| 2 | `level === 'off'` 或 `mode === 'unconfirmed'` | – | `CONTROL_INACTIVE` | allow | 未确认契约 = 观察模式，不拦 |
| 3 | `mutability === 'delegate'` 且 `state.directiveError` | `S` | `INVALID_DIRECTIVE` | 按 level | 指令有错时禁止派生子代理 |
| 4 | `action.legacyDelegationProtocol` 且 `agentBudget < DEFAULT_AGENT_LIMIT` | `S` | `LIFECYCLE_PROTOCOL_REQUIRED` | 按 level | 适配器无生命周期声明，无法证明有限预算 |
| 5 | `mode ∈ {answer, review, monitor}` 且 `mutability === 'write'` | `I` | `MODE_FORBIDS_MUTATION` | deny | **只读模式出现写 = 意图越界**，附 shell 分析原因 |
| 6 | 只读模式 且 `mutability === 'unknown'` | `I` | `MUTABILITY_UNPROVEN` | **ask**（`require_user_approval`） | 证明不了只读就问你 |
| 7 | `action.hashIntent` 且 `contract.hashPolicy !== 'allow'` | `H` | `HASH_NOT_AUTHORIZED` | `hashPolicy==='ask'` → ask；否则 deny | 默认 `deny` |
| 8 | `action.reachability === 'unreachable'` | `H` | `HYPOTHETICAL_UNREACHABLE` | **report_and_defer** | 加固没有可达输入或部署状态 → 只说明，不拦 |
| 9 | `allowedPaths` 数组存在、`mutability ∈ {write, unknown}`、`affectedPaths` 为空、且未声明 `**` | `S` | `WRITE_PATH_UNPROVEN` | **ask** | 工具可能写但路径不可证 |
| 10 | `affectedPaths` 中有路径不匹配 `allowedPaths` | `S` | `PATH_OUTSIDE_CONTRACT` | deny | 支持 `a/**` 前缀与 Windows 大小写不敏感比较 |
| 11 | `action.dependencyIntent` 且 `contract.dependencyPolicy !== 'allow'` | `S` | `DEPENDENCY_NOT_AUTHORIZED` | `dependencyPolicy==='ask'` → ask；否则 deny | 默认 `ask` |
| 12 | `delegate` 且 `action.unboundedDelegation` | `S` | `UNBOUNDED_DELEGATION` | 按 level | DSH 侧只有 `workflow` 被判为无界 |
| 13 | `delegate` 且 `action.duplicateActionId` | `S` | `DUPLICATE_ACTION_ID` | 按 level | 复用已接受的 action id |
| 14 | `delegate` 且 `delegation.unresolvedReasons` 非空、`agentBudget < DEFAULT` | `S` | `DELEGATION_STATE_UNPROVEN` | 按 level | 早前放行的活动没有证明边界 |
| 15 | `action.delegationLifecycleUnproven` 且 `agentBudget < DEFAULT` | `S` | `DELEGATION_LIFECYCLE_UNPROVEN` | 按 level | 宿主完成事件不区分每次 run |
| 16 | `delegate` 且 `activeAgents + delegationCount > agentBudget` | `S` | `AGENT_BUDGET_EXHAUSTED` | 按 level | 并发容量超限 |
| 17 | `action.authorization === 'unapproved_expansion'` | `S` | `UNAPPROVED_SCOPE_EXPANSION` | **ask** | 既非请求也非必要后果 = 范围膨胀 |
| 18 | 以上都不命中 | – | `WITHIN_CONTRACT` | allow | 在契约内 |

`src/controller.cjs` 另外产出两个 reasonCode：`APPROVAL_QUESTION_INVALID`（审批问题已过期、重复注册、契约已不允许、或与待决操作/绝对目录不匹配）与 `APPROVED_LAUNCHER_UNAVAILABLE`，均为 `S` 家族、`deny_and_explain`。

### 4.1 outcome → 宿主决策

`src/controller.cjs`：

```js
const denied = result.outcome === 'deny_and_explain' || result.outcome === 'require_user_approval';
const responseOutcome = denied ? options.denialResponseOutcome || 'permission_deny_returned'
  : result.outcome === 'report_and_defer' ? 'context_returned' : 'none';
```

| 内部 outcome | 语义 | DSH 侧落地 |
| --- | --- | --- |
| `allow` | 放行 | `null` → `next()` 不变 |
| `report_and_defer` | 不阻断，向模型投递一段说明文本 | `{ kind: 'context', text }`，插件自行注入；`tools/post-execute` 一律丢弃 context |
| `require_user_approval` | 需要人批 | 适配器层面仍是 `{ kind: 'deny', reason }`（Codex 有原生审批卡；DSH 无，模型须自己问用户） |
| `deny_and_explain` | 阻断并解释 | `{ kind: 'deny', reason }` |

`applyDshDecision(hookPoint, result, next, onContext)`：`deny` 在 `agent/pre-step` 上会降级成 `{ kind: 'reject' }`（因为 `deny` 不是合法的 PreStepDecision），reason 走 `onContext` 单独呈现；`context` 必须先 `await next()` 再注入，且下游的 deny 必须保留。

### 4.2 DSH 事件与字段映射

| DSH 原生事件 | 归一化 kind | 读取的真实字段 |
| --- | --- | --- |
| `session/created` | `session.start` | `session.id` |
| `agent/pre-step` | `prompt.submit` | `payload.agent.session`、`payload.messages`、`payload.turn` |
| `tools/pre-execute` | `action.before` | `exec.name`、`exec.arguments`、`exec.callId`、`exec.cwd` |
| `tools/post-execute` | `action.after` | `exec.callId` + 独立参数 `result`（waterfall 签名 `(exec, result, next)`） |
| `subagent/start` / `subagent/end` | `subagent.start` / `.stop` | `info.parentSessionId`、`info.id`、`info.runId` |
| `session/disposed` | `session.end` | `session.id` |

三条硬约束（写插件必须照做）：

1. **只有验证过的用户文本能立契约。** `isVerifiedUserMessage()` 要求 `message.source.kind === 'user'`。hook/config/系统提示注入产生的 `role: 'user'` 消息**不带任务授权**，否则注入内容就能解析 `$stop-that-shit` 指令偷偷立契约。
2. **子代理不能立契约。** `agent/pre-step` 中若 `session.header.parentSession` 存在（或 `rootSessionId !== session.id`）直接 `return null`。
3. **根会话不可验证 → fail closed。** `payload.requiresVerifiedRoot === true` 时直接返回 `{ kind: 'deny', reason: 'This tool call has no verified root session. ...' }`。

---

## 5. DSH 工具名 → 动作性质（真实映射）

分类器先 `toLowerCase()` 归一化名字，再按下列顺序判定（`classifyDshTool`）。

| 工具名 | 分类 | 备注 |
| --- | --- | --- |
| `read` `glob` `grep` `read_image` `web_fetch` `web_search` `lsp` `get_goal` `list_agents` `list_subagent_models` `load_workspace_dependencies` `list/read_mcp_resource(_templates)` `schedule_list` `schedule_view` `session_event_read` `session_event_search` `session_event_trace` `session_search` `session_trace` | `read` | 显式只读集合 |
| `ask_user_question` `create_goal` `update_goal` `exit_plan_mode` `interrupt_agent` `job_kill` `job_list` `job_output` `present` `send_message` `skill` `todo_write` `terminal_open` `terminal_read` `terminal_send` `terminal_signal` `wait_agent` `team_task_create/get/list/update` `cordis_inspect_list` `cordis_inspect_query` | `control` | `send_message` 特意放进 control，否则名字启发式会把 `send` 判成 write |
| `subagent` `subagent_fork` `spawn_teammate` `workflow` `ralph` | `delegate` | 全部计入容量 |
| `write` / `edit` | `write` | |
| `apply_patch` | `write` | 路径由 `*** Add/Update/Delete File:` / `*** Move to:` 头解析 |
| `bash` / `pwsh` | 按命令分析 | 见 §6 |
| `run_code` | `unknown` | 只有部署方证明受限时才 `control`（`setRunCodeBindingOnly(true)`） |
| `str_replace_editor` | `command === 'view'` → read，其余 → write | 四命令：view/create/str_replace/insert |
| `plugin_manager` | `list_plugins/list_bundles/list_version_exemptions` → read；`install_bundle/remove_bundle/set_bundle/set_plugin/set_version_exemption` → write；**未知 action 默认 write** | 取严格方向 |
| `plugin_market` | `list_indexes/list_plugins/list_versions` → read，其余 → `unknown` | |
| `schedule_create/edit/delete/update` | `write` | 无工作区路径，`affectedPaths = []` |
| `terminal_send` / `terminal_signal` / `terminal_close` | `write` | |
| 其他（含 `mcp__server__xxx`） | 名字启发式 | 见下 |

名字启发式（`codex-tool-classifier.cjs`）：

```js
const WRITE_NAME = /(?:^|__|_)(?:add|append|apply|archive|close|commit|copy|create|delete|deploy|edit|install|merge|move|patch|post|publish|push|remove|rename|send|set|submit|update|upload|write)(?:$|__|_)/i;
const READ_NAME  = /(?:^|__|_)(?:cat|check|diff|fetch|find|get|inspect|list|load|open|read|review|search|show|status|view)(?:$|__|_)/i;
// 都不中 → 'unknown'
```

> **对当前 DSH 版本的提醒**：本机工具名是 `ops_bash`、`ops_inspect_local_file`、`ops_grep`、`ops_glob` 等，不在上表的显式集合里。`ops_inspect_local_file` 会被 `READ_NAME` 的 `inspect` 命中判为 read；`ops_bash` 不会被 `isShellTool` 认作 `bash`，会落到名字启发式 → 含 `bash` 不在任何名单 → **判 `unknown`**。插件若直接照搬上游分类器，必须在 `SHELL_TOOLS` 里补 `ops_bash`，否则命令层分析（重定向、依赖、hash）对它不生效。

---

## 6. shell 静态分析规则

`analyzeShell(text)` 只解析静态词、字面量引号和简单命令链（没有 AST）。转义、扩展、脚本块一律 `unknown`。

| 情况 | 结果 | analysisReason |
| --- | --- | --- |
| 出现重定向 | `write` | `shell_redirection` |
| 无法静态解析 | `unknown` | `shell_syntax_unproven` |
| 命令名在 `WRITE_SHELL_COMMANDS` | `write` | – |
| 原生引号且非 PowerShell cmdlet | `unknown` | `native_quotes_unproven` |
| 未识别命令 | `unknown` | `shell_command_unproven` |
| 多命令链 | 取最严：任一 write → write；全 read → read；否则 unknown | – |

**写命令集合**：`remove-item move-item copy-item set-content add-content out-file new-item rm del erase rmdir mv cp touch mkdir tee apply_patch`

**读命令集合**：`get-content get-childitem get-item test-path resolve-path select-string select-object measure-object compare-object where-object` + `rg grep findstr cat ls dir pwd head tail wc type`

**子命令级写入**：`git add/commit/push/merge/rebase/checkout/switch/reset/restore/clean/tag`；`npm|pnpm|yarn add|install|remove|uninstall|publish`；`pip install`；`gh pr create|merge|close`、`gh issue create|close`、`gh release create`；`git branch -d/-m/-c/-f`、`--delete/--move/--force/...`。

**意图正则**（只在 `mutability !== 'read'` 且非字面量内容时生效）：

```js
// 命令行 hash
/\b(?:Get-FileHash|md5sum|sha(?:1|224|256|384|512)sum|shasum|b2sum)\b|\bcertutil\b[^\r\n]*\s-hashfile\b|\bopenssl\s+dgst\b/i
// 命令行依赖
/\b(?:npm|pnpm|yarn)\s+(?:add|install)\b|\bpip(?:3)?\s+install\b|\bcargo\s+add\b|\bdotnet\s+add\b[^\r\n]*\bpackage\b|\bgo\s+get\b|\bcomposer\s+require\b|\bbundle\s+add\b/i
// 源码层 hash API（仅限代码扩展名 .[cm]?[jt]sx? .py .go .rs .java .kt .cs .php .rb .c .cc .cpp .h .hpp）
/\b(?:createHash|createHmac)\s*\(|\bcrypto\.subtle\.digest\s*\(|\bhashlib\.(?:md5|sha1|sha224|sha256|sha384|sha512|blake2[bs])\s*\(|\bMessageDigest\.getInstance\s*\(|\bDigestUtils\.[A-Za-z0-9_]+\s*\(|\bsha(?:1|256|512)\.(?:New|Sum\w*)\s*\(|\b(?:bcrypt|argon2)\.hash\s*\(|\bpassword_hash\s*\(|\bPasswordHasher\s*\(/i
```

`apply_patch` 只扫 `+` 开头的行（排除 `+++`）。`Edit`/`str_replace` 扫 `new_str`/`new_string`，`Write`/`create` 扫 `content`/`file_text`。

---

## 7. 指令语法与语义

### 7.1 入口形态

| 宿主 | 形态 |
| --- | --- |
| 宿主无关 / Codex | `$stop-that-shit <mode> [params] -- <任务>` |
| Claude Code 插件 | `/stop-that-shit:stop-that-shit <mode> -- <任务>` |
| Claude Code 单独 Skill | `/stop-that-shit <mode> -- <任务>`（另有 optional `/sts` 别名，不自动注册） |
| Pi | `/skill:stop-that-shit <mode> -- <任务>` |
| omp | `--sts-contract "review agents=0 -- inspect"` 或 TUI 首行 `$stop-that-shit` |
| OpenCode | `$stop-that-shit review -- ...` |

**位置规则**：指令必须放在**消息第一个非空行**，不在引号或代码块内。任务正文跟在 `--`、`: ` 或换行之后。代码块里的示例不设置指令字段。未知字段或冲突值 → 契约保持原样，要求重提一条正确指令。

### 7.2 mode

| mode | 含义 | Guard 默认 |
| --- | --- | --- |
| `review` | 审查并报告问题 | 写操作停止 |
| `answer` | 回答问题 | 写操作停止 |
| `monitor` | 持续检查、报告 | 写操作停止 |
| `change` | 允许完成任务的必要修改 | 只放行请求内工作与必要后果 |
| `watch` | 观察动作，不阻断 | 一切降级为 `report_and_defer` |
| `unconfirmed` | 安装后默认，纯观察 | 全部 allow（`CONTROL_INACTIVE`） |

### 7.3 参数

| 参数 | 取值 | 语义 |
| --- | --- | --- |
| `files=a\|b` | `路径`，支持 `**`、`dir/**` | 硬文件边界。**只在完整边界已知时用**；先沿调用链查清，别为了显得精确而编文件列表 |
| `deps=allow\|ask\|deny` | 默认 `ask` | 新增依赖。`ask` → 一次原生审批，与具体命令和目标目录绑定 |
| `hash=allow\|ask\|deny` | 默认 `deny` | 引入/执行 hash。`allow` 时须说明消费者、替代掉的成本、改变的决策 |
| `agents=N` | 默认不限；`0` 禁止新委派 | 并发子代理容量。超限批次原子拒绝 |

### 7.4 检查命令（不改变当前契约）

```text
$stop-that-shit status
$stop-that-shit runtime
$stop-that-shit explain evt_...
$stop-that-shit label evt_... correct|incorrect|inconclusive
```

### 7.5 审批语义（Codex `change deps=ask`）

一次原生审批问题绑定**那一条**依赖命令与它提议的目标目录。必须点明确的 allow / deny；关掉、不回答、或回普通文字都不构成授权。allow 允许**十分钟内一次匹配重试**，会话策略仍是 `deps=ask`。子代理的提议、回答和一次性 runner ticket 留在子代理自己的状态里，父的审批不能被子复用。

### 7.6 可选子技能：STSS（别再废话）

文字层去防御，与 Guard 无关，可单独装。

| 宿主 | 改写 | 审核 |
| --- | --- | --- |
| Codex | `$stss rewrite -- 把这个提案写直接。` | `$stss audit -- 找出防御性废话。` |
| Claude Code | `/stop-that-shit:stss rewrite -- ...` | `/stop-that-shit:stss audit -- ...` |
| Pi | `/skill:stss rewrite -- ...` | `/skill:stss audit -- ...` |

对每个句子走 Sentence Consumer Test：谁用这句话？它改变了什么理解或决定？删掉会变假或误导什么？然后选 `DROP` / `CALIBRATE` / `RELOCATE` / `KEEP`。**不能只看关键词**——同一句话在一个上下文是废话，在另一个是必需。`NO_DECISION_CONSUMER` 表示它既不服务理解也不服务决策。

---

## 8. 交付纪律（写进输出的部分）

- 报告结果 + 相关验证。别把内部过程笔记和没被要求的告诫写进产品。
- 必要条件、告示、限制：**被要求时**，或它改变读者如何解释/使用结果时才写；放在决策点旁边。
- 不确定的说法：收窄或归属，不要用免责声明围一圈。
- 收尾不要再加一轮"最终审计"来满足规则。

---

## 9. 边界与坑

1. **`unconfirmed` 是默认态。** 装了 Guard 不等于在拦；观察模式下一切 allow。报告"被拦住"必须有明确 mode 武装 + 宿主侧真实 denial 才成立。
2. **`watch` 永不阻断。** 所有 `controlledOutcome` 在 `watch` 下退化为 `report_and_defer`。
3. **Skill 是建议性的。** SKILL.md 原文：`This Skill is advisory and works without the Guard hooks. It cannot guarantee model behavior.` 只有装了 Guard 才有机器强制。
4. **Guard 不猜语义。** 它不会因为你写了 `cache`、`retry`、`migration` 就判你多余——`MODE_FORBIDS_MUTATION` 之类只看动作性质和显式字段。
5. **fail closed 优先于放行。** 路径不可证、根会话不可证、状态损坏，都偏向拒绝而不是放过。
6. **未知 action 一律按 write 处理**（`plugin_manager`），因为 write 在无 `files=` 的 change 契约下会被拒，而 `unknown` 只会 ask——严格方向更安全。
7. **`workflow` 无界。** 只有它带 `isUnboundedDelegation === true`，所以 `agents=N` 对它不可证。

---

## 10. 推断与缺口标注

- §2 中把四类与具体 reasonCode 对应，属于我的整理映射；上游 README 只给四类自然语言定义，`decision.cjs` 只给 `family` 字母，两者没有一对一的官方对照表。
- §3 五步的"停在这里的含义"逐条展开自 SKILL.md 的 Stop Ladder 原文；README 的中文五步是同一内容的压缩版。
- `git branch` 参数级 read/unknown 判定（`classifyGitBranchArguments`）细节较多，本文只列结论，未逐分支展开。
- `action-approval.cjs`（15331 字节）只做了针对性核对（审批卡与提案绑定、一次性消费），未逐行整理；其字段级规则若需要，可再单独出一份。
- DSH 预览版 0.2.7-dsh.1 只验证了 Linux x86_64 的 `web` profile Standard 预设，上游明确说未验证 Windows、Desktop 与其他预设。
