# Demo — 未开发完善 / 待续的插件

这里放**还没打通**或者**只完成一半**的插件。和 `packages/` 里的成品分开，避免装上去之后才发现不能用。

放进来的标准很宽松：能激活、不崩、但有一块关键能力没闭环，就算 Demo。

---

## xs-steer-pass — 插队通行证

**状态：可用但关键能力未闭环（2026-12-04）**

### 想做什么

DeepSeek Harness 的 `agent.steer()` 能把排队消息挪进正在跑的回合，但入口埋得很深：默认 `busyEnter = 'queue'`，运行中按 Enter 只是排队；插队要么按 Ctrl/⌘+Enter，要么点排队条上那一行。这个插件想做一条常驻的排队条，点一次就把消息插进去。

### 做成了什么

| 部分 | 状态 |
| --- | --- |
| 输入框下方常驻排队条（`conversation.composer.dock`，order 60） | ✅ 工作 |
| 单条排队只显示一个「插队」按钮，多条时每条一个 chip | ✅ 工作 |
| 点下去显示「插队中，请等候…」，成功后「工具跑完立刻处理」 | ✅ 工作 |
| 连续失败 3 次停止轮询并报错码，不刷屏 | ✅ 工作 |
| **消息真的进 `next-step`** | ❌ **没打通** |

### 卡在哪

`session.updateQueue(id, { kind: 'steer' })` 在 Client 侧被调用后，队列投影 `next-turn` 长度不变，`next-step` 一直是 0。Host 侧的实时诊断（`index.js` 里 `installSteerDiagnostics`）证明：

```
step/end  status:running  kind:running  aborted:false  {nextTurn:1, nextStep:0}
```

`aborted` 全程为 `false`，说明不是「点过停止导致信号锁死」那条路。而会话日志里 `agent/inbox/spliced` 的 `target` 有时是 `next-turn`（应为 `next-step`），有时干脆没有 splice 事件。

**下一步要查**：
1. Client 的 `updateQueue` 到底有没有发出去（加一个可见的返回值码，已预留 `[code]` 后缀）
2. Host 的 `send()` 里 `wakingAfterAbort` 分支是否在别的时机被走到
3. `agent.inbox.splice('next-step', ...)` 是否被 Inbox 内部重定向

### 附带的补丁（这个是好用的）

`index.js` 里的 `subprocess abort bridge`：`@deepseek-ai/dsh-subprocess-local` 的 `spawnSubprocess()` 调 Node `spawn()` 时**没传 `signal`**，导致中止信号永远到不了子进程——点停止后 `sleep 120` 会跑满 123 秒。这个补丁在 `internals.spawn` 缝合点接回信号，**实测有效**：

- 打补丁前：中止后 step 继续跑满 123 秒
- 打补丁后：中止与 `step/end` 在同一秒落地

### 安装

```bash
# 在 DSH 里
plugin_manager install_bundle  <本目录绝对路径>/xs-steer-pass
```

Host 半零依赖（不要加 `schemastery`：link 安装时插件目录没有 `node_modules`，裸 import 会让整行打成 inactive）。

### 注意

`index.js` 会在 `%DSH_PROFILE_DIR%/_steer-diag.log` 里追加诊断行（每个 step 边界一行）。确认完问题后可以删掉 `installSteerDiagnostics` 的调用。
