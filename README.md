# XS 插件集 · DeepSeek Harness

三个给 [DeepSeek Harness](https://github.com/deepseek-ai) 用的本地插件。装完刷新页面即生效。

| 插件 | 作用 | 侧边栏入口 |
| --- | --- | --- |
| **xs-sidebar-shelf** 侧边栏收纳盒 | 把侧边栏那一大堆插件入口收进一个按钮，进去再逐个打开 | 面板列表（`plugins` 下面一位） |
| **xs-stop-that-shit** STOP THAT SHIT 守卫 | 任务边界守卫：拦住范围膨胀、无用防御、意图越界、任务打转 | 盾牌图标 + 侧栏底部快捷开关 |
| **xs-dev-diary** 开发者日记 | 对话顶部居中一枚太空舱胶囊，点开是开发者日记工作台：网状图 / 树状图 / 时间轴三视图，节点可拖可连，分组球还能布尔融合与套娃 | 侧栏「开发者日记」+ 顶部胶囊 |

---

## 一、xs-sidebar-shelf — 侧边栏收纳盒

### 它解决什么

插件装多了以后，`sidebar.panellist` 那一条竖列会堆十几个图标：插件、导师、媒体台、设计、日程、搜索、工作台……每个都要占一格，聊天区被挤，还找不到东西。

这个插件把它们收进一个抽屉。

### 行为

- **收纳态**：侧边栏只留两样 —— 当前所在面板那一个图标 + 收纳盒。当前 active 那行永远不隐藏，所以不会出现「一个入口都点不到」的死状态。
- **点收纳盒**：主区打开仓储页，卡片网格列出全部入口（真实图标 + 名字 + 当前标记）。点哪个开哪个，右上角有「返回对话」。
- **总开关**：仓储页右上角的开关关掉，立刻恢复原始图标堆；开回来又收走。状态存在 `localStorage['xs-sidebar-shelf:mode']`。

### 怎么实现的

不收编别人的组件，也不改写宿主代码：

1. 面板清单来自 `ctx.slots.entriesOfSlot('sidebar.panellist')`，`ctx.slots.subscribe` 实时跟随插件增删。
2. 从自己的 glyph 元素 `closest('nav')` 找到宿主那个面板列容器，对兄弟行 `style.setProperty('display','none','important')`。
3. `MutationObserver`（`childList` + `aria-current`）维持状态：切换面板、装新插件都会重算。
4. 插件卸载时按 `data-xs-shelf-hidden` 标记逐行还原，不留隐形容器。
5. 样式只用 `--dsw-alias-*` 主题 token，跟随明暗主题。

---

## 二、xs-stop-that-shit — STOP THAT SHIT 守卫

参考 [lennney/stop-that-shit](https://github.com/lennney/stop-that-shit)（MIT）。上游规则逐条拆解在 [`packages/xs-stop-that-shit/research/rules-zh.md`](packages/xs-stop-that-shit/research/rules-zh.md)。

### 它解决什么

你只让它导出一个文件，它顺手算了个没人读的 SHA-256；你让它 review，它找到问题就开始改；修一个点，它想重构旁边模块。理由一个比一个严谨，token 花完了活还没拿到。

这个插件把「边界」变成一道真的关卡：守卫武装时，越界的工具调用**当场被拒并给出理由**，而不是等模型自己反省。

### 侧边栏开关（三层）

1. **盾牌图标** —— 武装时变红显横杠，解除时显对勾。
2. **底部快捷开关** —— Settings 旁边那颗 STS 钮，一键开/关，不用进页面。
3. **守卫控制台** —— 点图标进主区：总开关、模式（拦截 / 仅审计）、全局只读、同参重复上限，外加判定顺序和四类 SHIT 的说明。

三层共享同一份状态：写入走 `ctx.remote.settings.mutate('xs-stop-that-shit', ...)`，Host 侧读 `Config` 的 volatile 字段 —— 改完原地生效，不重启插件。

### 拦什么

| 判定 | 触发条件 | 结果 |
| --- | --- | --- |
| 意图越界 I | 只读契约下 `write` / `edit` / `apply_patch` / `vscode_write_file` 等写类工具 | `deny`，说明当前是只读契约 |
| 意图越界 I | 只读契约下 `ops_bash` 等命令里出现 `rm` `mv` `cp` `>` `>>` `sed -i` `git commit` | `deny` |
| 范围膨胀 S | 写类工具的目标路径不在会话契约声明的 `scopes` 前缀内 | `deny`，列出允许范围 |
| 任务打转 T | 同一工具 + 完全相同的参数超过 `repeatLimit` 次 | `deny`，提示换参数或收尾 |
| 仅审计 | 以上任意一条，`mode=audit` | 放行，只记录 |

上游 guard 只机器判 S/H/I 三类（`src/decision.cjs` 里没有 `family:'T'`），T 是按上游文字规则补的状态比对。H（无用防御）没有机器可证的信号，只留在规则文本层，不进拦截器。

### 会话契约工具 `stop_that_shit`

| action | 语义 |
| --- | --- |
| `status` | 看当前状态 |
| `review` | 声明本轮只读审查 → 改文件立刻被拒 |
| `fix` | 声明本轮可改，可带 `scopes` 收窄范围 |
| `off` | 清除本会话契约 |

契约按 session 存在 Host 内存；工具调用本身留在会话日志里。重启后契约清空需重设，全局开关状态保存在 Config 里。

### 配置

```yaml
armed: false        # 总开关（侧边栏控制）
mode: block         # block | audit
readOnly: false     # 全局只读
repeatLimit: 3      # 同参重复上限，0 = 关闭
```

---

## 三、xs-dev-diary — 开发者日记

### 它解决什么

一个项目做久了，做过什么、为什么这么做、当时用了什么工具、哪张截图对应哪次改动，全散在几十轮对话里。翻记录像考古。

这个插件把开发过程变成一张能看、能拖的图：Agent 边干边记，你自己也能往上加。

### 行为

**① 顶部太空舱**

对话页窗口正上方居中一枚胶囊（注册在 `shell.overlay`，不受滚动容器裁剪）：舱窗里一颗黄灯，录制时变红并脉冲；右侧显示节点数。点开是下拉窗：Agent 记录开关、最近 6 条、打开工作台。

**② 工作台三视图（三种完全不同的读法）**

| 视图 | 根层 | 进入某一组之后 |
| --- | --- | --- |
| **网状图** | 一颗颗漂浮的**球**，可拖、可融合、可套娃 | 自写力导向的**胶囊图**：斥力 + 弹簧 + 中心引力，alpha 衰减到阈值自动停机 |
| **树状图** | 一片**森林**：每棵树 = 一个分组，树桩写数量、树干往上长、5 根枝梢各挂一片叶子（节点标题） | 主干 + 枝条的缩进树 |
| **时间轴** | 一条**横向坐标轴**，分组钉在轴上，背景铺 88×88 经纬网格 | 同一根轴，每个节点一个站点，按时间从左往右 |

三视图都支持**滚轮缩放**（树状图 / 时间轴 0.5~1.6，球视图 0.45~2.0）：`Shift + 滚轮` 改为滚动内容，`Ctrl + 滚轮` 放行给浏览器。缩放值、球的摆位、树的摆位、卡片的纵向偏移全部存 localStorage。

时间轴额外：卡片可以**上下拖**（只动垂直方向，水平仍严格按时间顺序），卡片右下的「＋」尾巴能拖出一根线落到另一张卡片上，松手弹关系选择器，直接建立真实的节点边。

三者共用一层工作台底：工程纸网格 + 半调网点 + 四角彩色光斑 + 顶部五色跑道。

**③ 分组球的玩法**

根层按 **对话**（默认）或 **按类型** 聚成球（面包屑右侧切换），球半径随节点数增长。球可以拖着摆，位置记住：

- **⚭ 布尔**：goo 滤镜（高斯模糊 + 对比度拉升），两球重叠过半自动融合成一坨，中点浮 `∪ 总数` 标签。
- **↔ 连线**：跨类关系画灰色虚线 + 数字（点它可以「固化成手动连线」）；球右侧的「＋」把手能手动拉黄色实线 + 关系名，点中点标签可删。
- **◎ 套娃**：拖进球心弹「＋」、拖出弹「−」；缩进去的球按 `0.78^层数` 变小，容纳的球按子球半径和撑大，解除后双向复原。

**④ 自己的内容**

「＋ 新建节点」（或按 `N`）、节点右键：重命名 / 编辑 / 删除、球右键：重命名 / 进入、连线右键：删除 / 从线中点拉出支链。分组名是覆盖层，按 key 存在 localStorage，不污染原始数据。

### 怎么实现的

- **Host**：日记存 `$DSH_HOME/dev-diary/diary.json`（串行写队列 + 临时文件 rename 原子替换）；`dev_diary` 工具做增删改查；`ctx.inject(['webServer'])` 注册 `/xs-dev-diary/api`（GET 全量 / POST 操作）与 `/xs-dev-diary/shot`（本地截图直出，限 png/jpg/webp/gif/bmp，16MB）。
- **录制开关**：开启时每轮把「当前日记状态 + 该怎么记」作为动态 runtime context 注入 prompt，换个会话它也会自己记。
- **Client**：`shell.overlay` 放胶囊，`main` 放工作台；两端走同源 HTTP，Client 每 5 秒轮询并在 focus / visibilitychange 时立刻刷新。
- **不白屏**：工作台与网状图各包一层 ErrorBoundary，崩溃写进 `~/.dsh/dev-diary/errors.log`，只坏那一块。

### 已知限制

- 交互全部基于指针事件，触屏未专门适配。
- 套娃关系、球坐标、手动球连线存在浏览器 localStorage，不跨设备同步；节点本身在 Host 的 JSON 里。

---

## Demo

未开发完善的插件放在 [`Demo/`](Demo/) 里，和上面两个成品分开。

| 插件 | 状态 |
| --- | --- |
| **[xs-steer-pass](Demo/xs-steer-pass/)** 插队通行证 | UI 与轮询已就位，`steer` 未闭环（消息进不了 `next-step`）。附带一个**已验证有效**的 subprocess 中止补丁 |

细节见 [`Demo/README.md`](Demo/README.md)。

---

## 安装

插件是普通的 DSH bundle（`package.json` 里声明 `dsh.bundle.patch`），用 Plugin Manager 安装即可：

```
plugin_manager install_bundle  target=<绝对路径>/packages/xs-sidebar-shelf
plugin_manager install_bundle  target=<绝对路径>/packages/xs-stop-that-shit
plugin_manager install_bundle  target=<绝对路径>/packages/xs-dev-diary
plugin_manager install_bundle  target=<绝对路径>/Demo/xs-steer-pass
```

安装后 **刷新页面** 加载 Client 半边。

- Client 半是磁盘上的 `client.js`，本仓库以 link 方式安装，改完刷新即生效。
- Host 半在安装时激活，`stop_that_shit` 工具会立刻出现在工具列表里。
- `xs-stop-that-shit` 依赖 `@deepseek-ai/schemastery`（`~3.18.5`）。以 link 方式安装时，需在该包目录里 `npm install` 一次，让 Node 能解析到它；直接发布成 tarball 安装则不需要。

## 兼容性

- 需要一个提供 `sidebar.panellist` / `main` / `sidebar.footer.action` / `shell.leading` 这些槽的 Harness 版本（即带 `@deepseek-ai/dsh-client-ui-sidebar` 的 Web 版）。
- 不 import 任何 `@deepseek-ai/dsh-client-ui-*` 包，样式只依赖 `--dsw-alias-*` token，所以宿主改名 token 只会让外观退化，不会把面板弄崩。

## 目录

```
packages/
  xs-sidebar-shelf/       收纳盒（Host 空壳 + Client 全量 UI）
  xs-stop-that-shit/      守卫（Host 工具与 pre-execute 守卫 + Client 控制台）
  xs-dev-diary/           开发者日记（Host 存储 / 工具 / HTTP 桥 + Client 胶囊与工作台）
    research/             上游规则拆解与提示词压缩版
Demo/
  xs-steer-pass/          插队通行证（未闭环；含 subprocess 中止补丁）
```

## 许可

MIT。`xs-stop-that-shit` 的规则与判定思路来自 [lennney/stop-that-shit](https://github.com/lennney/stop-that-shit)（MIT），本仓库为 DeepSeek Harness 的独立实现。
