# xs-sidebar-shelf

把侧边栏里一大堆插件入口收进一个按钮，点进去再逐个打开。

```bash
plugin_manager install_bundle  target=<绝对路径>/packages/xs-sidebar-shelf
```

安装后刷新页面。

## 结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 半，空壳（纯 UI 插件，不注册工具） |
| `client.js` | 全部实现：`sidebar.panellist` 入口 + `main` 仓储页 + 兄弟行收纳 |
| `cordis.patch.yml` | bundle patch，装进 profile 时插入一行 |
| `locale/*.json` | Plugin Manager 里显示的中英标题与描述 |

## 行为

- 收纳态：侧栏只留当前面板 + 收纳盒；当前 active 行永不隐藏。
- 点收纳盒进仓储页，卡片网格列出全部入口，点哪个开哪个。
- 仓储页右上开关关掉即恢复原始图标堆，状态存 `localStorage['xs-sidebar-shelf:mode']`。

完整说明见[仓库根 README](../../README.md)。
