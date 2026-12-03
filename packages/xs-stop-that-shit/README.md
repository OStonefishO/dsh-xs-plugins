# xs-stop-that-shit

STOP THAT SHIT 任务边界守卫，带侧边栏开关。

参考 [lennney/stop-that-shit](https://github.com/lennney/stop-that-shit)（MIT）。

```bash
plugin_manager install_bundle  target=<绝对路径>/packages/xs-stop-that-shit
```

以 link 方式安装时先在该目录 `npm install` 一次（`@deepseek-ai/schemastery` 需要能被 Node 解析到）。

## 结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 半：`stop_that_shit` 工具 + `tools/pre-execute` 守卫 + volatile Config |
| `client.js` | Client 半：盾牌图标 + 侧栏底部快捷开关 + 守卫控制台 |
| `research/rules-zh.md` | 上游判定规则的中文拆解（含真实分支条件与 reasonCode） |
| `research/system-prompt-section.md` | 可直接嵌入系统提示词的压缩版规则 |

## 侧边栏开关（三层）

1. 盾牌图标：武装时变红显横杠，解除时显对勾
2. 侧栏底部快捷开关：Settings 旁边一键开关
3. 守卫控制台：总开关 / 拦截或仅审计 / 全局只读 / 同参重复上限

状态写入 `Config` 的 volatile 字段，改完原地生效不重启插件。

## 拦截规则

| 判定 | 条件 | 结果 |
| --- | --- | --- |
| I 意图越界 | 只读契约下的写类工具 | `deny` |
| I 意图越界 | 只读契约下 `ops_bash` 出现写命令特征 | `deny` |
| S 范围膨胀 | 写目标不在契约 `scopes` 前缀内 | `deny` |
| T 任务打转 | 同工具同参数超过 `repeatLimit` 次 | `deny` |
| 仅审计 | `mode=audit` 时以上任意一条 | 放行并记录 |

## 会话契约

`stop_that_shit action="review" | "fix" | "off" | "status"`，`fix` 可带 `scopes` 收窄范围。

完整说明见[仓库根 README](../../README.md)。
