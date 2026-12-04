window.__ModuleLoader__.load({
  id: 'xs-dev-diary',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useMemo, useCallback } = React;

    let createPortal = null;
    try {
      const dom = require('react-dom');
      if (dom && typeof dom.createPortal === 'function') createPortal = dom.createPortal;
    } catch {
      createPortal = null;
    }

    const NS = 'xsDevDiary';
    const PANEL_ID = 'xs-dev-diary';
    const API = '/xs-dev-diary/api';
    const SHOT = '/xs-dev-diary/shot?path=';
    const POS_KEY = 'xs-dev-diary:positions';
    const VIEW_KEY = 'xs-dev-diary:view';

    const zh = {
      'capsule.label': '开发者日记',
      'capsule.title': '开发者日记',
      'capsule.nodes': '{n} 节点',
      'capsule.idle': '未记录',
      'pop.title': '开发者日记',
      'pop.subtitle': '开发内容、设计、流程与截图连成一张网。',
      'pop.record': 'Agent 记录',
      'pop.record.on': '录制中',
      'pop.record.off': '已关闭',
      'pop.hint.on': '下一轮起，Agent 会把进展写进日记。',
      'pop.hint.off': '打开后 Agent 会自动记录开发内容。',
      'pop.recent': '最近',
      'pop.empty': '还没有记录。打开录制，让 Agent 边做边写。',
      'pop.open': '打开工作台',
      'pop.refresh': '刷新',
      'pop.close': '收起',
      'work.title': '开发者日记',
      'work.subtitle': '每一个节点是开发中的一块拼图，连线是它们之间的关系。',
      'work.view.net': '网状图',
      'work.view.tree': '树状图',
      'work.view.line': '时间轴',
      'work.search': '搜索节点、标签、工具…',
      'work.refresh': '刷新',
      'work.back': '返回对话',
      'work.empty.title': '还没有任何节点',
      'work.empty.body': '打开胶囊里的「Agent 记录」，或者让 Agent 直接用 dev_diary 工具记一条。',
      'work.count': '{n} 节点 · {m} 连线',
      'work.detail.title': '节点详情',
      'work.detail.pick': '点一个节点看它的设计、截图和连线。',
      'work.detail.body': '内容',
      'work.detail.shots': '截图 / 草图',
      'work.detail.links': '关联',
      'work.detail.tools': '工具',
      'work.detail.tags': '标签',
      'work.detail.open': '打开原图',
      'work.detail.remove': '删除节点',
      'work.detail.zoom': '聚焦',
      'work.detail.none': '（没有正文）',
      'work.detail.incoming': '被指向',
      'work.detail.outgoing': '指向',
      'work.kind': '类型',
      'work.status': '状态',
      'work.legend': '波普图例',
      'work.new': '新建节点',
      'work.export': '复制 Markdown',
      'work.relayout': '重排布局',
      'work.filter': '点图例筛选类型',
      'scope.all': '全部',
      'scope.root': '全部节点',
      'group.session': '按对话',
      'group.kind': '按类型',
      'group.session.hint': '一个大球 = 一次对话里记录的所有节点',
      'group.kind.hint': '一个大球 = 一种类型的全部节点',
      'group.workbench': '工作台手动记录',
      'ball.mode.goo': '⚭ 布尔',
      'ball.mode.line': '↔ 连线',
      'ball.mode.nest': '◎ 套娃',
      'ball.mode.goo.hint': '把两颗球拖到一起，重叠到一半就自动融合成一个形状',
      'ball.mode.line.hint': '球之间按跨类型的关系画线，线上数字是关系条数',
      'ball.mode.nest.hint': '把小球拖进大球里，大球变半透明包住它',
      'editor.create': '写一条新节点',
      'editor.edit': '编辑节点',
      'editor.title': '标题',
      'editor.title.ph': '一句话说清做了什么',
      'editor.kind': '类型',
      'editor.body': '正文',
      'editor.body.ph': '动机、关键参数、取舍、下一步…',
      'editor.tags': '标签',
      'editor.tools': '工具',
      'editor.shots': '截图路径（一行一个，可写 路径|说明）',
      'editor.parent': '挂在哪个节点下（建立包含关系）',
      'editor.parent.none': '不挂，作为根节点',
      'editor.cancel': '取消',
      'editor.save': '保存',
      'editor.remove': '删除',
      'editor.dirty': '未保存',
      'link.pick': '选一个关系',
      'toast.copied': 'Markdown 已复制',
      'toast.saved': '已保存',
      'toast.failed': '保存失败',
      'detail.edit': '编辑',
      'detail.unlink': '断开这条连线',
      'edge.menu': '连线',
      'edge.delete': '删除这条连线',
      'edge.branch': '从这里拉出支链',
      'edge.hint': '点一个节点完成连接 · Esc 取消',
      'menu.node': '节点',
      'menu.ball': '分组',
      'menu.rename': '重命名',
      'menu.delete': '删除',
      'menu.enter': '进入这一组',
      'menu.autoLink': '自动关系',
      'menu.line': '连线',
      'menu.detach': '断开与主轴的连接',
      'menu.reconnect': '重新连到主轴',
      'menu.linkFrom': '拉一条线连接到…',
      'editor.parent.search': '搜索节点标题 / 标签…',
      'trash.title': '回收站',
      'trash.empty': '回收站是空的',
      'trash.restore': '恢复',
      'trash.purge': '永久删除',
      'work.groups': '编组框',
      'work.groups.hint': '显示或隐藏编组圈',
      'menu.deleteGroup': '删除整组（进回收站）',
      'trash.groupMoved': '已把 {n} 个节点移入回收站',
      'bulk.group': '编组',
      'bulk.group.hint': '给选中的节点打上同一个标签',
      'bulk.group.heading': '给 {n} 个节点打标签',
      'bulk.group.done': '已给 {n} 个节点打上「{tag}」',
      'bulk.group.done2': '已把 {n} 个节点编成「{tag}」',
      'menu.renameGroup': '重命名这一组',
      'menu.renameGroup.prompt': '新的组名',
      'menu.deleteNodeGroup': '删除这一组（只解散，不删节点）',
      'bulk.untag.done': '已取消编组「{tag}」',
      'menu.selectGroup': '选中整组',
      'menu.collapse': '折叠这一组',
      'menu.expand': '展开这一组',
      'menu.untag': '取消编组（移除标签）',
      'menu.linkGroup': '连接到其他组…（再点那个圈）',
      'menu.cancelLink': '取消连接',
      'menu.cutGroupLink': '断开与「{tag}」的连接',
      'link.mode.off': '连线模式：关',
      'link.mode.on': '连线模式：开',
      'link.mode.pick': '点第二张卡片建立连线',
      'menu.solidify': '固化成手动连线',
      'zoom.in': '放大',
      'zoom.out': '缩小',
      'zoom.reset': '恢复 100%',
      'kind.feature': '核心功能',
      'kind.design': '设计思路',
      'kind.flow': '后续流程',
      'kind.decision': '取舍决定',
      'kind.tool': '工具',
      'kind.sketch': '设计草图',
      'kind.shot': '结果截图',
      'kind.result': '验证结果',
      'kind.issue': '问题',
      'kind.note': '笔记',
      'rel.contains': '包含',
      'rel.depends': '依赖',
      'rel.explains': '解释',
      'rel.produces': '产出',
      'rel.extends': '延伸',
      'rel.blocks': '阻塞',
      'rel.related': '相关',
      'status.idea': '想法',
      'status.doing': '进行中',
      'status.done': '已完成',
      'status.parked': '搁置',
      'err.offline': '读不到 Host 数据。',
    };
    const en = {
      'capsule.label': 'Dev diary',
      'capsule.title': 'Developer diary',
      'capsule.nodes': '{n} nodes',
      'capsule.idle': 'Not recording',
      'pop.title': 'Developer diary',
      'pop.subtitle': 'Features, design, flow and screenshots, linked into one graph.',
      'pop.record': 'Agent recording',
      'pop.record.on': 'Recording',
      'pop.record.off': 'Off',
      'pop.hint.on': 'From the next turn on, the agent writes progress into the diary.',
      'pop.hint.off': 'Turn this on and the agent records development work by itself.',
      'pop.recent': 'Recent',
      'pop.empty': 'Nothing yet. Turn recording on and let the agent write as it works.',
      'pop.open': 'Open workbench',
      'pop.refresh': 'Refresh',
      'pop.close': 'Collapse',
      'work.title': 'Developer diary',
      'work.subtitle': 'Every node is a piece of the build; every edge is how they relate.',
      'work.view.net': 'Graph',
      'work.view.tree': 'Tree',
      'work.view.line': 'Timeline',
      'work.search': 'Search nodes, tags, tools…',
      'work.refresh': 'Refresh',
      'work.back': 'Back to conversation',
      'work.empty.title': 'No nodes yet',
      'work.empty.body': 'Turn on “Agent recording” in the capsule, or ask the agent to record with the dev_diary tool.',
      'work.count': '{n} nodes · {m} edges',
      'work.detail.title': 'Node',
      'work.detail.pick': 'Pick a node to see its design, screenshots and links.',
      'work.detail.body': 'Content',
      'work.detail.shots': 'Screenshots',
      'work.detail.links': 'Links',
      'work.detail.tools': 'Tools',
      'work.detail.tags': 'Tags',
      'work.detail.open': 'Open image',
      'work.detail.remove': 'Delete node',
      'work.detail.zoom': 'Focus',
      'work.detail.none': '(empty)',
      'work.detail.incoming': 'incoming',
      'work.detail.outgoing': 'outgoing',
      'work.kind': 'Kind',
      'work.status': 'Status',
      'work.legend': 'Legend',
      'work.new': 'New node',
      'work.export': 'Copy Markdown',
      'work.relayout': 'Re-layout',
      'work.filter': 'Click a legend chip to filter',
      'scope.all': 'All',
      'scope.root': 'All nodes',
      'group.session': 'By chat',
      'group.kind': 'By kind',
      'group.session.hint': 'One ball = every node recorded in one conversation',
      'group.kind.hint': 'One ball = every node of one kind',
      'group.workbench': 'Workbench entries',
      'ball.mode.goo': '⚭ Merge',
      'ball.mode.line': '↔ Links',
      'ball.mode.nest': '◎ Nest',
      'ball.mode.goo.hint': 'Drag two balls together; past half overlap they fuse into one shape',
      'ball.mode.line.hint': 'Draw a line per cross-kind relation; the number counts them',
      'ball.mode.nest.hint': 'Drop a small ball inside a big one; the host turns translucent',
      'editor.create': 'New node',
      'editor.edit': 'Edit node',
      'editor.title': 'Title',
      'editor.title.ph': 'One line: what was built',
      'editor.kind': 'Kind',
      'editor.body': 'Content',
      'editor.body.ph': 'Motivation, key parameters, tradeoffs, next step…',
      'editor.tags': 'Tags',
      'editor.tools': 'Tools',
      'editor.shots': 'Screenshot paths (one per line, optional path|caption)',
      'editor.parent': 'Nest under (creates a contains edge)',
      'editor.parent.none': 'Keep as a root node',
      'editor.cancel': 'Cancel',
      'editor.save': 'Save',
      'editor.remove': 'Delete',
      'editor.dirty': 'Unsaved',
      'link.pick': 'Pick a relation',
      'toast.copied': 'Markdown copied',
      'toast.saved': 'Saved',
      'toast.failed': 'Save failed',
      'detail.edit': 'Edit',
      'detail.unlink': 'Remove this link',
      'edge.menu': 'Edge',
      'edge.delete': 'Delete this link',
      'edge.branch': 'Branch from here',
      'edge.hint': 'Click a node to finish · Esc to cancel',
      'menu.node': 'Node',
      'menu.ball': 'Group',
      'menu.rename': 'Rename',
      'menu.delete': 'Delete',
      'menu.enter': 'Enter this group',
      'menu.autoLink': 'Derived relation',
      'menu.line': 'Link',
      'menu.detach': 'Detach from axis',
      'menu.reconnect': 'Reconnect to axis',
      'menu.linkFrom': 'Draw a link to…',
      'editor.parent.search': 'Search title / tag…',
      'trash.title': 'Trash',
      'trash.empty': 'Trash is empty',
      'trash.restore': 'Restore',
      'trash.purge': 'Delete forever',
      'work.groups': 'Groups',
      'work.groups.hint': 'Show or hide group rings',
      'menu.deleteGroup': 'Delete whole group (to trash)',
      'trash.groupMoved': 'Moved {n} nodes to trash',
      'bulk.group': 'Group',
      'bulk.group.hint': 'Tag every selected node',
      'bulk.group.heading': 'Tag {n} nodes',
      'bulk.group.done': 'Tagged {n} nodes with "{tag}"',
      'bulk.group.done2': 'Grouped {n} nodes as "{tag}"',
      'menu.renameGroup': 'Rename group',
      'menu.renameGroup.prompt': 'New group name',
      'menu.deleteNodeGroup': 'Delete group (nodes stay)',
      'bulk.untag.done': 'Ungrouped "{tag}"',
      'menu.selectGroup': 'Select whole group',
      'menu.collapse': 'Collapse group',
      'menu.expand': 'Expand group',
      'menu.untag': 'Ungroup (remove tag)',
      'menu.linkGroup': 'Link to another group… (click its ring)',
      'menu.cancelLink': 'Cancel linking',
      'menu.cutGroupLink': 'Cut link to "{tag}"',
      'link.mode.off': 'Link mode: off',
      'link.mode.on': 'Link mode: on',
      'link.mode.pick': 'Click a second card to link',
      'menu.solidify': 'Turn into a manual link',
      'zoom.in': 'Zoom in',
      'zoom.out': 'Zoom out',
      'zoom.reset': 'Reset to 100%',
      'kind.feature': 'Feature',
      'kind.design': 'Design',
      'kind.flow': 'Flow',
      'kind.decision': 'Decision',
      'kind.tool': 'Tool',
      'kind.sketch': 'Sketch',
      'kind.shot': 'Screenshot',
      'kind.result': 'Result',
      'kind.issue': 'Issue',
      'kind.note': 'Note',
      'rel.contains': 'contains',
      'rel.depends': 'depends',
      'rel.explains': 'explains',
      'rel.produces': 'produces',
      'rel.extends': 'extends',
      'rel.blocks': 'blocks',
      'rel.related': 'related',
      'status.idea': 'idea',
      'status.doing': 'doing',
      'status.done': 'done',
      'status.parked': 'parked',
      'err.offline': 'Host data is unreachable.',
    };

    const KIND_COLOR = {
      feature: '#FFD400',
      design: '#00D1FF',
      flow: '#7C4DFF',
      decision: '#FF7A00',
      tool: '#00E38C',
      sketch: '#FF8FB1',
      shot: '#FF4D6D',
      result: '#9BE15D',
      issue: '#FF6B35',
      note: '#C7D0DA',
    };
    const KIND_ORDER = ['feature', 'design', 'flow', 'decision', 'tool', 'sketch', 'shot', 'result', 'issue', 'note'];
    const RELATIONS = ['contains', 'depends', 'explains', 'produces', 'extends', 'blocks', 'related'];

    const CSS = [
      '@keyframes xsdd-pop-in{0%{opacity:0;transform:translateY(-6px) scale(.96)}100%{opacity:1;transform:none}}',
      '@keyframes xsdd-pulse{0%{box-shadow:0 0 0 0 rgba(255,77,109,.55)}70%{box-shadow:0 0 0 7px rgba(255,77,109,0)}100%{box-shadow:0 0 0 0 rgba(255,77,109,0)}}',
      '@keyframes xsdd-flow{to{stroke-dashoffset:-24}}',
      '@keyframes xsdd-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}',
      '.xsdd-pod-dock{position:fixed;top:9px;left:50%;transform:translateX(-50%);z-index:60;display:flex;justify-content:center;pointer-events:none;-webkit-app-region:no-drag;}',
      '.xsdd-pod{pointer-events:auto;-webkit-app-region:no-drag;position:relative;display:flex;align-items:center;gap:9px;height:38px;padding:0 13px 0 8px;border-radius:999px;cursor:pointer;font:inherit;background:linear-gradient(180deg,#252b3a 0%,#151a24 52%,#0a0c12 100%);border:1px solid rgba(140,200,255,.3);box-shadow:0 12px 30px -14px rgba(0,209,255,.75),0 3px 10px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.26),inset 0 -7px 14px rgba(0,0,0,.72);color:#e9f5ff;transition:transform .24s cubic-bezier(.34,1.56,.64,1),box-shadow .24s ease,border-color .24s ease;}',
      '.xsdd-pod::before,.xsdd-pod::after{content:"";position:absolute;top:50%;width:4px;height:12px;border-radius:2px;background:linear-gradient(180deg,#7b8899,#2a313d);transform:translateY(-50%);box-shadow:0 0 6px rgba(0,209,255,.45);}',
      '.xsdd-pod::before{left:-3px;}',
      '.xsdd-pod::after{right:-3px;}',
      '.xsdd-pod:hover{transform:translateY(-2px) scale(1.015);border-color:rgba(0,209,255,.85);box-shadow:0 16px 38px -12px rgba(0,209,255,.95),0 3px 12px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.34),inset 0 -7px 14px rgba(0,0,0,.72);}',
      '.xsdd-pod[data-open="true"]{border-color:rgba(0,209,255,.95);box-shadow:0 0 0 3px rgba(0,209,255,.16),0 16px 38px -12px rgba(0,209,255,.95);}',
      '.xsdd-pod[data-rec="true"]{border-color:rgba(255,77,109,.78);box-shadow:0 12px 30px -14px rgba(255,77,109,.92),0 3px 10px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.26),inset 0 -7px 14px rgba(0,0,0,.72);}',
      '.xsdd-pod-window{position:relative;width:24px;height:24px;border-radius:50%;flex:none;overflow:hidden;display:grid;place-items:center;background:radial-gradient(circle at 34% 28%,#3d4a5e,#0a0d13 72%);border:1.5px solid rgba(180,225,255,.45);box-shadow:inset 0 0 8px rgba(0,0,0,.92),0 0 10px rgba(0,209,255,.25);}',
      '.xsdd-pod-core{width:8px;height:8px;border-radius:50%;background:#FFD400;box-shadow:0 0 8px #FFD400,0 0 16px rgba(255,212,0,.6);transition:background .3s ease,box-shadow .3s ease;}',
      '.xsdd-pod[data-rec="true"] .xsdd-pod-core{background:#FF4D6D;box-shadow:0 0 8px #FF4D6D,0 0 18px rgba(255,77,109,.75);animation:xsdd-pulse 1.6s ease-out infinite;}',
      '.xsdd-pod-glare{position:absolute;top:3px;left:4px;width:9px;height:5px;border-radius:50%;background:rgba(255,255,255,.5);filter:blur(1px);transform:rotate(-24deg);}',
      '.xsdd-pod-text{display:flex;flex-direction:column;gap:1px;line-height:1;text-align:left;}',
      '.xsdd-pod-name{font-size:11.5px;font-weight:700;letter-spacing:.05em;}',
      '.xsdd-pod-state{font-size:8px;letter-spacing:.18em;font-weight:700;color:#5fd8ff;opacity:.92;}',
      '.xsdd-pod[data-rec="true"] .xsdd-pod-state{color:#ff8ba3;}',
      '.xsdd-pod-sep{width:1px;height:18px;flex:none;background:linear-gradient(180deg,transparent,rgba(140,200,255,.4),transparent);}',
      '.xsdd-pod-count{display:flex;flex-direction:column;align-items:center;line-height:1;}',
      '.xsdd-pod-count b{font-size:12px;font-weight:700;}',
      '.xsdd-pod-count i{font-size:7px;font-style:normal;letter-spacing:.14em;color:#7fa2b8;margin-top:2px;}',
      '.xsdd-pod-leds{display:flex;gap:3px;align-items:center;}',
      '.xsdd-pod-led{width:4px;height:4px;border-radius:50%;background:#26303c;box-shadow:inset 0 0 2px rgba(0,0,0,.9);}',
      '.xsdd-pod-led[data-on="true"]{background:#00D1FF;box-shadow:0 0 6px #00D1FF;}',
      '.xsdd-drop{position:fixed;z-index:2147483000;width:396px;max-width:calc(100vw - 24px);-webkit-app-region:no-drag;}',
      '.xsdd-pop{position:relative;width:100%;box-sizing:border-box;border-radius:22px;padding:16px 16px 12px;background:var(--dsw-alias-bg-layer-1);border:1.5px solid var(--dsw-alias-border-l2);box-shadow:0 26px 68px rgba(0,0,0,.34),0 0 0 1px rgba(0,209,255,.12);animation:xsdd-pop-in .22s cubic-bezier(.34,1.56,.64,1);font-size:13px;color:var(--dsw-alias-label-primary);transform-origin:top center;}',
      '.xsdd-pop-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px;}',
      '.xsdd-pop-title{margin:0;font-size:15px;font-weight:700;letter-spacing:.01em;display:flex;align-items:center;gap:8px;}',
      '.xsdd-pop-sub{margin:4px 0 0;font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5;}',
      '.xsdd-pop-x{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:16px;line-height:1;padding:2px 4px;border-radius:8px;}',
      '.xsdd-pop-x:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.xsdd-record{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:16px;border:1.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);margin-bottom:10px;}',
      '.xsdd-record[data-on="true"]{border-color:#FF4D6D;background:linear-gradient(180deg,rgba(255,77,109,.14),rgba(255,77,109,.04));}',
      '.xsdd-switch{position:relative;width:38px;height:20px;border-radius:999px;border:none;background:var(--dsw-alias-border-l2);cursor:pointer;flex:none;transition:background .18s ease;padding:0;}',
      '.xsdd-switch[aria-checked="true"]{background:#FF4D6D;}',
      '.xsdd-switch-thumb{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-switch[aria-checked="true"] .xsdd-switch-thumb{transform:translateX(18px);}',
      '.xsdd-record-text{flex:1;min-width:0;}',
      '.xsdd-record-label{font-weight:600;font-size:12.5px;}',
      '.xsdd-record-hint{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px;line-height:1.45;}',
      '.xsdd-pop-section{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:8px 0 6px;}',
      '.xsdd-list{display:flex;flex-direction:column;gap:4px;max-height:238px;overflow:auto;padding-right:2px;}',
      '.xsdd-item{display:flex;align-items:flex-start;gap:9px;padding:7px 8px;border-radius:12px;border:1px solid transparent;background:transparent;cursor:pointer;text-align:left;font:inherit;color:inherit;transition:background .14s ease,border-color .14s ease;}',
      '.xsdd-item:hover{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1);}',
      '.xsdd-item-bar{width:4px;border-radius:999px;align-self:stretch;flex:none;min-height:22px;}',
      '.xsdd-item-main{flex:1;min-width:0;}',
      '.xsdd-item-title{font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-item-meta{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:2px;display:flex;gap:6px;align-items:center;}',
      '.xsdd-empty{padding:16px 12px;border-radius:14px;border:1.5px dashed var(--dsw-alias-border-l2);font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.6;text-align:center;}',
      '.xsdd-pop-foot{display:flex;gap:8px;margin-top:12px;}',
      '.xsdd-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;padding:7px 14px;cursor:pointer;transition:transform .16s cubic-bezier(.34,1.56,.64,1),box-shadow .16s ease,background .16s ease;}',
      '.xsdd-btn:hover{transform:translateY(-1px);}',
      '.xsdd-btn[data-primary="true"]{background:#FFD400;border-color:#101014;color:#101014;box-shadow:3px 3px 0 #101014;}',
      '.xsdd-btn[data-primary="true"]:hover{box-shadow:4px 4px 0 #101014;}',
      '.xsdd-btn[data-ghost="true"]{background:transparent;}',
      '.xsdd-shell{--xsdd-ink:var(--dsw-alias-label-primary);display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);position:relative;}',
      '.xsdd-shell::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle,color-mix(in srgb,currentColor 9%,transparent) 1px,transparent 1.2px);background-size:18px 18px;opacity:.5;}',
      '.xsdd-bar{position:relative;z-index:2;display:flex;align-items:center;gap:14px;padding:14px 20px 12px;border-bottom:1.5px solid var(--dsw-alias-border-l1);flex-wrap:wrap;background:linear-gradient(180deg,rgba(255,212,0,.07),transparent 72%);}',
      '.xsdd-bar::after{content:"";position:absolute;left:0;right:0;bottom:-1.5px;height:2px;background:linear-gradient(90deg,#FFD400,#FF4D6D,#00D1FF,#7C4DFF,#00E38C);opacity:.85;}',
      '.xsdd-brand{display:flex;flex-direction:column;gap:2px;min-width:0;}',
      '.xsdd-brand-title{display:flex;align-items:center;gap:9px;font-size:17px;font-weight:700;letter-spacing:.01em;}',
      '.xsdd-brand-badge{display:inline-flex;align-items:center;justify-content:center;height:20px;padding:0 8px;border-radius:999px;border:1.5px solid #101014;background:#00E38C;color:#101014;font-size:10.5px;font-weight:700;}',
      '.xsdd-brand-sub{font-size:11px;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-tabs{display:inline-flex;padding:3px;gap:2px;border-radius:999px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);}',
      '.xsdd-tab{border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:600;padding:5px 13px;border-radius:999px;cursor:pointer;transition:background .16s ease,color .16s ease,transform .16s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-tab:hover{color:var(--dsw-alias-label-primary);}',
      '.xsdd-tab[data-active="true"]{background:#101014;color:#FFD400;}',
      '.xsdd-bar-right{margin-left:auto;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
      '.xsdd-search{height:28px;border-radius:999px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:inherit;font:inherit;font-size:12px;padding:0 12px;min-width:180px;outline:none;}',
      '.xsdd-search:focus{border-color:var(--dsw-alias-brand-primary);}',
      '.xsdd-body{position:relative;z-index:1;display:flex;flex:1;min-height:0;background:radial-gradient(circle at 6% 4%,rgba(255,212,0,.22),transparent 36%),radial-gradient(circle at 94% 2%,rgba(0,209,255,.22),transparent 38%),radial-gradient(circle at 86% 98%,rgba(255,77,109,.2),transparent 38%),radial-gradient(circle at 10% 96%,rgba(124,77,255,.22),transparent 40%),var(--dsw-alias-bg-base);}',
      '.xsdd-zoomwrap{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column;overflow:hidden;}',
      '.xsdd-body::before{content:"";position:absolute;left:0;right:0;top:0;height:5px;pointer-events:none;background:linear-gradient(90deg,#FFD400,#FF4D6D,#00D1FF,#7C4DFF,#00E38C);opacity:.95;}',
      '.xsdd-body::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.62;background-image:linear-gradient(to right,color-mix(in srgb,currentColor 8%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in srgb,currentColor 8%,transparent) 1px,transparent 1px),radial-gradient(circle,color-mix(in srgb,currentColor 11%,transparent) 1px,transparent 1.4px);background-size:28px 28px,28px 28px,14px 14px;}',
      '.xsdd-body > *{position:relative;z-index:1;}',
      '.xsdd-canvas{flex:1;position:relative;min-width:0;overflow:hidden;}',
      '.xsdd-svg{display:block;width:100%;height:100%;cursor:grab;touch-action:none;}',
      '.xsdd-svg[data-panning="true"]{cursor:grabbing;}',
      '.xsdd-node{cursor:pointer;}',
      '.xsdd-node-shadow{opacity:.92;}',
      '.xsdd-node-label{font-size:12.5px;font-weight:700;fill:#101014;pointer-events:none;user-select:none;}',
      '.xsdd-node-kind{font-size:9.5px;font-weight:700;fill:#101014;opacity:.68;pointer-events:none;user-select:none;letter-spacing:.06em;}',
      '.xsdd-edge{fill:none;stroke:var(--dsw-alias-label-secondary);stroke-width:1.5;opacity:.42;stroke-dasharray:6 6;animation:xsdd-flow 1.4s linear infinite;}',
      '.xsdd-edge[data-hot="true"]{stroke:var(--dsw-alias-brand-primary);opacity:.95;stroke-width:2.4;}',
      '.xsdd-edge[data-hover="true"]{stroke:#FFD400;opacity:1;stroke-width:3.4;stroke-dasharray:none;animation:none;}',
      '.xsdd-edge-hit{cursor:pointer;}',
      '.xsdd-menu-title{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);padding:2px 8px 4px;}',
      '.xsdd-rename-mask{position:fixed;inset:0;z-index:2147482400;}',
      '.xsdd-rename{position:fixed;z-index:2147482500;width:304px;border-radius:16px;border:2px solid var(--xsdd-ink);background:var(--dsw-alias-bg-layer-1);box-shadow:5px 5px 0 var(--xsdd-ink);padding:12px;animation:xsdd-pop-in .18s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-edge-menu-mask{position:fixed;inset:0;z-index:2147482400;}',
      '.xsdd-edge-menu{position:fixed;z-index:2147482500;min-width:176px;border-radius:14px;border:2px solid var(--xsdd-ink);background:var(--dsw-alias-bg-layer-1);box-shadow:5px 5px 0 var(--xsdd-ink);padding:6px;display:flex;flex-direction:column;gap:3px;animation:xsdd-pop-in .16s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-edge-menu button{border:none;background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:600;text-align:left;padding:8px 10px;border-radius:10px;cursor:pointer;}',
      '.xsdd-edge-menu button:hover{background:var(--dsw-alias-bg-layer-2);}',
      '.xsdd-edge-menu button[data-danger="true"]{color:#FF4D6D;}',
      '.xsdd-edge-menu button[data-danger="true"]:hover{background:rgba(255,77,109,.14);}',
      '.xsdd-armed-hint{position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:5;background:#101014;color:#FFD400;border:2px solid #FFD400;border-radius:999px;padding:6px 14px;font-size:11.5px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.4);pointer-events:none;}',
      '.xsdd-zoom{position:absolute;right:14px;bottom:14px;display:flex;flex-direction:column;gap:6px;z-index:3;}',
      '.xsdd-zoom button{width:30px;height:30px;border-radius:12px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:inherit;font:inherit;font-size:15px;line-height:1;cursor:pointer;box-shadow:2px 2px 0 rgba(0,0,0,.18);}',
      '.xsdd-zoom button:hover{border-color:var(--dsw-alias-brand-primary);}',
      '.xsdd-legend{position:absolute;left:14px;bottom:14px;display:flex;gap:6px;flex-wrap:wrap;max-width:58%;z-index:4;pointer-events:auto;padding:6px;border-radius:14px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 84%,transparent);border:1px solid var(--dsw-alias-border-l1);backdrop-filter:blur(4px);}',
      '.xsdd-legend span{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:600;padding:3px 8px;border-radius:999px;border:1.5px solid #101014;background:rgba(255,255,255,.86);color:#101014;}',
      '.xsdd-legend i{width:7px;height:7px;border-radius:3px;display:inline-block;}',
      '.xsdd-tree{position:relative;z-index:1;flex:1;overflow:auto;padding:22px 26px 56px;}',
      '.xsdd-tree-row{display:flex;gap:0;align-items:flex-start;}',
      '.xsdd-tree-rail{width:22px;flex:none;position:relative;}',
      '.xsdd-tree-rail::before{content:"";position:absolute;left:9px;top:0;bottom:0;width:3px;border-radius:3px;background:linear-gradient(180deg,transparent,var(--rail,var(--dsw-alias-border-l1)) 18%,var(--rail,var(--dsw-alias-border-l1)) 82%,transparent);opacity:.8;}',
      '.xsdd-tree-card{flex:1;min-width:0;margin:5px 0;padding:11px 14px;border-radius:18px;border:2px solid var(--xsdd-ink);background:var(--dsw-alias-bg-layer-1);box-shadow:4px 4px 0 var(--xsdd-ink);cursor:pointer;transition:transform .16s cubic-bezier(.34,1.56,.64,1),box-shadow .16s ease;}',
      '.xsdd-tree-card:hover{transform:translate(-1px,-1px);box-shadow:5px 5px 0 var(--xsdd-ink);}',
      '.xsdd-tree-card[data-active="true"]{box-shadow:6px 6px 0 var(--xsdd-ink);transform:translate(-2px,-2px);border-color:#FFD400;}',
      '.xsdd-tree-head{display:flex;align-items:center;gap:8px;}',
      '.xsdd-chip{display:inline-flex;align-items:center;gap:5px;height:18px;padding:0 8px;border-radius:999px;border:1.5px solid var(--xsdd-ink);font-size:9.5px;font-weight:700;color:#101014;flex:none;}',
      '.xsdd-tree-title{font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;}',
      '.xsdd-tree-meta{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:5px;display:flex;gap:9px;flex-wrap:wrap;}',
      '.xsdd-tree-body{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}',
      '.xsdd-line{position:relative;z-index:1;flex:1;overflow:auto;padding:22px 26px 56px;}',
      '.xsdd-day{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:16px 0 8px;display:flex;align-items:center;gap:10px;}',
      '.xsdd-day::before{content:"";width:11px;height:11px;border-radius:50%;flex:none;background:#FFD400;border:2px solid var(--xsdd-ink);}',
      '.xsdd-day::after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--dsw-alias-border-l1),transparent);}',
      '.xsdd-daygroup{position:relative;padding-left:26px;}',
      '.xsdd-daygroup::before{content:"";position:absolute;left:5px;top:40px;bottom:10px;width:2px;border-radius:2px;background:linear-gradient(180deg,var(--dsw-alias-border-l2),transparent);}',
      '.xsdd-detail{width:344px;flex:none;border-left:1.5px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;min-height:0;background:var(--dsw-alias-bg-layer-1);}',
      '.xsdd-detail[data-collapsed="true"]{display:none;}',
      '.xsdd-detail-head{padding:14px 16px 10px;border-bottom:1.5px solid var(--dsw-alias-border-l1);display:flex;align-items:center;justify-content:space-between;gap:10px;}',
      '.xsdd-detail-title{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:0;}',
      '.xsdd-detail-body{flex:1;overflow:auto;padding:14px 16px 28px;}',
      '.xsdd-detail-node-title{font-size:16px;font-weight:700;line-height:1.35;margin:8px 0 6px;word-break:break-word;}',
      '.xsdd-detail-label{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:16px 0 6px;}',
      '.xsdd-detail-text{font-size:12.5px;line-height:1.68;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary);}',
      '.xsdd-shots{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.xsdd-shot{border-radius:12px;overflow:hidden;border:2px solid #101014;background:var(--dsw-alias-bg-layer-2);cursor:pointer;position:relative;}',
      '.xsdd-shot img{display:block;width:100%;height:82px;object-fit:cover;}',
      '.xsdd-shot span{display:block;font-size:9.5px;padding:3px 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-links{display:flex;flex-direction:column;gap:5px;}',
      '.xsdd-linkrow{display:flex;align-items:center;gap:4px;}',
      '.xsdd-linkrow .xsdd-link{flex:1;min-width:0;}',
      '.xsdd-linkrow .xsdd-iconbtn{padding:2px 7px;flex:none;}',
      '.xsdd-link{display:flex;align-items:center;gap:8px;padding:6px 9px;border-radius:11px;border:1px solid var(--dsw-alias-border-l1);background:transparent;cursor:pointer;font:inherit;color:inherit;text-align:left;font-size:11.5px;}',
      '.xsdd-link:hover{border-color:var(--dsw-alias-brand-primary);}',
      '.xsdd-link-rel{font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:999px;border:1.5px solid #101014;color:#101014;flex:none;}',
      '.xsdd-link-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-tagline{display:flex;flex-wrap:wrap;gap:5px;}',
      '.xsdd-tag{font-size:10.5px;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);}',
      '.xsdd-detail-foot{padding:10px 16px 16px;border-top:1.5px solid var(--dsw-alias-border-l1);display:flex;gap:8px;}',
      '.xsdd-danger{border-color:#FF4D6D !important;color:#FF4D6D !important;}',
      '.xsdd-blank{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:40px;text-align:center;}',
      '.xsdd-blank-title{font-size:15px;font-weight:700;}',
      '.xsdd-blank-body{font-size:12.5px;color:var(--dsw-alias-label-secondary);line-height:1.7;max-width:340px;}',
      '.xsdd-shell,.xsdd-bar,.xsdd-tab,.xsdd-btn,.xsdd-search,.xsdd-detail,.xsdd-canvas,.xsdd-tree,.xsdd-line,.xsdd-svg{-webkit-app-region:no-drag;}',
      '.xsdd-daygroup::after{content:"";position:absolute;left:0;top:38px;bottom:8px;width:11px;border-radius:6px;background-image:radial-gradient(circle,var(--dsw-alias-bg-base) 2.2px,transparent 2.6px);background-size:11px 15px;background-repeat:repeat-y;opacity:.9;}',
      '.xsdd-tree-rail::after{content:"";position:absolute;left:6px;top:50%;width:14px;height:2px;border-radius:2px;background:var(--rail,var(--dsw-alias-border-l1));transform:translateY(-50%);}',
      '@keyframes xsdd-rise{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}',
      '.xsdd-tree-card{animation:xsdd-rise .3s cubic-bezier(.34,1.56,.64,1) both;}',
      '.xsdd-rings{fill:none;stroke:currentColor;stroke-width:1;opacity:.15;stroke-dasharray:3 9;}',
      '.xsdd-modal-mask{position:fixed;inset:0;z-index:2147482000;background:rgba(6,8,12,.55);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:32px;-webkit-app-region:no-drag;}',
      '.xsdd-modal{width:560px;max-width:100%;max-height:88vh;display:flex;flex-direction:column;border-radius:24px;border:2px solid var(--xsdd-ink);background:var(--dsw-alias-bg-layer-1);box-shadow:8px 8px 0 var(--xsdd-ink),0 30px 70px rgba(0,0,0,.45);animation:xsdd-pop-in .24s cubic-bezier(.34,1.56,.64,1);overflow:hidden;}',
      '.xsdd-modal-head{display:flex;align-items:center;gap:10px;padding:16px 18px 12px;border-bottom:1.5px solid var(--dsw-alias-border-l1);}',
      '.xsdd-modal-title{font-size:14px;font-weight:700;margin:0;flex:1;}',
      '.xsdd-modal-body{flex:1;overflow:auto;padding:14px 18px 6px;display:flex;flex-direction:column;gap:12px;}',
      '.xsdd-field{display:flex;flex-direction:column;gap:5px;}',
      '.xsdd-field-row{display:flex;gap:10px;}',
      '.xsdd-field-label{font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-input,.xsdd-textarea,.xsdd-select{width:100%;box-sizing:border-box;border-radius:12px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:inherit;font:inherit;font-size:12.5px;padding:8px 11px;outline:none;}',
      '.xsdd-input:focus,.xsdd-textarea:focus,.xsdd-select:focus{border-color:#FFD400;box-shadow:0 0 0 3px rgba(255,212,0,.18);}',
      '.xsdd-textarea{min-height:96px;resize:vertical;line-height:1.6;}',
      '.xsdd-kindpick{display:flex;flex-wrap:wrap;gap:6px;}',
      '.xsdd-kindpick button{border:1.5px solid var(--xsdd-ink);background:transparent;color:inherit;font:inherit;font-size:11px;font-weight:600;padding:4px 10px;border-radius:999px;cursor:pointer;opacity:.6;transition:opacity .14s ease,transform .14s ease;}',
      '.xsdd-kindpick button:hover{opacity:1;transform:translateY(-1px);}',
      '.xsdd-kindpick button[data-on="true"]{opacity:1;color:#101014;}',
      '.xsdd-modal-foot{display:flex;gap:8px;justify-content:flex-end;padding:12px 18px 16px;border-top:1.5px solid var(--dsw-alias-border-l1);}',
      '.xsdd-relpicker{position:fixed;z-index:2147482500;border-radius:16px;border:2px solid var(--xsdd-ink);background:var(--dsw-alias-bg-layer-1);box-shadow:5px 5px 0 var(--xsdd-ink);padding:10px;display:flex;flex-wrap:wrap;gap:6px;width:278px;animation:xsdd-pop-in .18s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-relpicker button{border:1.5px solid var(--xsdd-ink);background:transparent;color:inherit;font:inherit;font-size:11.5px;font-weight:600;padding:6px 12px;border-radius:999px;cursor:pointer;transition:transform .14s ease,background .14s ease;}',
      '.xsdd-relpicker button:hover{background:#FFD400;color:#101014;transform:translateY(-1px);}',
      '.xsdd-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147482600;background:#101014;color:#FFD400;border:2px solid #FFD400;border-radius:999px;padding:7px 16px;font-size:12px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.4);animation:xsdd-pop-in .2s ease;}',
      '.xsdd-iconbtn{border:1.5px solid var(--dsw-alias-border-l2);background:transparent;color:inherit;font:inherit;font-size:11px;padding:3px 9px;border-radius:999px;cursor:pointer;}',
      '.xsdd-iconbtn:hover{border-color:#FFD400;color:#FFD400;}',
      '.xsdd-handle{opacity:0;transition:opacity .14s ease;cursor:crosshair;}',
      '.xsdd-node:hover .xsdd-handle{opacity:1;}',
      '.xsdd-legend span{cursor:pointer;transition:opacity .14s ease,transform .14s ease;}',
      '.xsdd-legend span:hover{transform:translateY(-1px);}',
      '.xsdd-legend span[data-off="true"]{opacity:.32;}',
      '.xsdd-crumbs{display:flex;align-items:center;gap:6px;padding:8px 20px 6px;position:relative;z-index:2;}',
      '.xsdd-crumb{border:1.5px solid var(--xsdd-ink);background:transparent;color:inherit;font:inherit;font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;cursor:pointer;transition:transform .14s ease;}',
      '.xsdd-crumb:hover{transform:translateY(-1px);}',
      '.xsdd-crumb[data-active="true"]{background:#101014;color:#FFD400;}',
      '.xsdd-crumb-sep{opacity:.45;font-size:12px;}',
      '.xsdd-groupby{display:inline-flex;gap:3px;padding:3px;border-radius:999px;border:1.5px solid var(--xsdd-ink);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 86%,transparent);}',
      '.xsdd-groupby button{border:none;background:transparent;color:inherit;font:inherit;font-size:10.5px;font-weight:700;padding:3px 10px;border-radius:999px;cursor:pointer;opacity:.6;}',
      '.xsdd-groupby button:hover{opacity:1;}',
      '.xsdd-groupby button[data-on="true"]{background:#101014;color:#FFD400;opacity:1;}',
      '.xsdd-ballwrap{position:relative;flex:1;min-height:0;display:flex;}',
      '.xsdd-ballmodes{position:absolute;left:14px;top:12px;z-index:4;display:inline-flex;gap:3px;padding:4px;border-radius:999px;border:1.5px solid var(--xsdd-ink);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 86%,transparent);backdrop-filter:blur(4px);}',
      '.xsdd-ballmodes button{border:none;background:transparent;color:inherit;font:inherit;font-size:11px;font-weight:700;padding:4px 11px;border-radius:999px;cursor:pointer;opacity:.62;transition:opacity .14s ease,background .14s ease;}',
      '.xsdd-ballmodes button:hover{opacity:1;}',
      '.xsdd-ballmodes button[data-on="true"]{background:#101014;color:#FFD400;opacity:1;}',
      '.xsdd-ballzoom{border:none;background:transparent;color:inherit;font:inherit;font-size:10.5px;font-weight:800;padding:4px 9px;border-radius:999px;cursor:pointer;opacity:.5;font-variant-numeric:tabular-nums;transition:opacity .14s ease,color .14s ease;}',
      '.xsdd-ballzoom:hover{opacity:1;color:#FFD400;}',
      '.xsdd-ball-hint{position:absolute;left:16px;bottom:14px;z-index:4;font-size:10.5px;color:var(--dsw-alias-label-secondary);pointer-events:none;}',
      '.xsdd-ball{cursor:grab;}',
      '.xsdd-ball:active{cursor:grabbing;}',
      '.xsdd-ball-handle{opacity:0;transition:opacity .14s ease;cursor:crosshair;}',
      '.xsdd-ball:hover .xsdd-ball-handle{opacity:1;}',
      '@keyframes xsdd-drop-pop{0%{opacity:0;transform:scale(.35)}70%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:scale(1)}}',
      '@keyframes xsdd-drop-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}',
      '.xsdd-drop-pop{animation:xsdd-drop-pop .26s cubic-bezier(.34,1.56,.64,1) both;transform-origin:0px 0px;}',
      '.xsdd-drop-breathe{animation:xsdd-drop-breathe 1.5s ease-in-out .26s infinite;transform-origin:0px 0px;}',
      '.xsdd-ball-shape{transition:r .3s cubic-bezier(.34,1.56,.64,1),opacity .28s ease,stroke-width .18s ease;}',
      '.xsdd-groupgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(236px,1fr));gap:14px;align-content:start;}',
      '.xsdd-group-card{display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:22px;border:3px solid var(--xsdd-ink);background:var(--dsw-alias-bg-layer-1);box-shadow:6px 6px 0 var(--xsdd-ink);cursor:pointer;font:inherit;color:inherit;text-align:left;transition:transform .16s cubic-bezier(.34,1.56,.64,1),box-shadow .16s ease;}',
      '.xsdd-group-card:hover{transform:translate(-2px,-2px);box-shadow:8px 8px 0 var(--xsdd-ink);}',
      '.xsdd-group-top{display:flex;align-items:center;gap:9px;}',
      '.xsdd-group-ball{width:22px;height:22px;border-radius:50%;flex:none;border:2px solid var(--xsdd-ink);}',
      '.xsdd-group-name{font-size:13px;font-weight:800;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-group-count{font-size:12px;font-weight:800;opacity:.6;}',
      '.xsdd-group-list{display:flex;flex-direction:column;gap:3px;}',
      '.xsdd-group-item{font-size:11px;opacity:.72;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-axis{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;gap:14px;padding:12px 26px 46px;overflow:auto;box-sizing:border-box;}',
      '.xsdd-axis-rail{position:absolute;left:30px;top:26px;bottom:32px;width:3px;border-radius:3px;background:linear-gradient(180deg,#FFD400,#FF4D6D,#00D1FF,#7C4DFF,#00E38C);opacity:.8;}',
      '.xsdd-axis-row{position:relative;display:flex;align-items:stretch;gap:0;border:none;background:transparent;padding:0;cursor:pointer;text-align:left;font:inherit;color:inherit;}',
      '.xsdd-axis-dot{position:absolute;left:21px;top:26px;width:18px;height:18px;border-radius:50%;background:var(--tone);border:2.5px solid var(--xsdd-ink);box-shadow:0 0 0 5px color-mix(in srgb,var(--tone) 20%,transparent);z-index:2;transition:transform .16s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-axis-row:hover .xsdd-axis-dot{transform:scale(1.3);}',
      '.xsdd-axis-stem{width:60px;flex:none;display:flex;align-items:flex-start;justify-content:flex-end;padding:22px 9px 0 0;font-size:10px;font-weight:800;letter-spacing:.08em;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;}',
      '.xsdd-axis-card{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px;padding:13px 16px;border-radius:20px;border:2.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);box-shadow:4px 4px 0 var(--xsdd-ink);transition:transform .16s cubic-bezier(.34,1.56,.64,1),box-shadow .16s ease;}',
      '.xsdd-axis-row:hover .xsdd-axis-card{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--xsdd-ink);}',
      '.xsdd-axis--tree .xsdd-axis-rail{width:2px;background:var(--dsw-alias-border-l2);opacity:.9;}',
      '.xsdd-axis--tree .xsdd-axis-dot{width:13px;height:13px;left:23.5px;top:28px;border-width:2px;box-shadow:0 0 0 4px color-mix(in srgb,var(--tone) 16%,transparent);}',
      '.xsdd-axis--tree .xsdd-axis-stem::before{content:"";position:absolute;left:30px;top:34px;width:26px;height:2px;border-radius:2px;background:var(--dsw-alias-border-l2);}',
      '.xsdd-axis--tree .xsdd-axis-card{border-radius:16px;}',
      '.xsdd-tree .xsdd-axis,.xsdd-line .xsdd-axis{flex:none;overflow:visible;min-height:0;}',
      '.xsdd-group-more{display:block;font-size:10.5px;font-weight:700;opacity:.55;margin-top:2px;}',
      '.xsdd-forest{position:relative;z-index:1;flex:1;min-height:0;overflow:hidden;padding:8px 18px 44px;user-select:none;}',
      '.xsdd-plant{position:absolute;width:310px;border:none;background:transparent;padding:0;cursor:grab;font:inherit;color:inherit;display:flex;flex-direction:column;align-items:center;transition:filter .18s ease;}',
      '.xsdd-plant:hover{filter:brightness(1.06) drop-shadow(0 6px 16px rgba(0,0,0,.32));}',
      '.xsdd-plant[data-dragging="true"]{cursor:grabbing;filter:drop-shadow(0 12px 26px rgba(0,0,0,.55));z-index:3;}',
      '.xsdd-plant-label{font-size:12px;font-weight:800;margin-top:-12px;max-width:224px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-forest,.xsdd-haxis{cursor:grab;}',
      '.xsdd-forest[data-panning="true"],.xsdd-haxis:active{cursor:grabbing;}',
      '.xsdd-group-item{display:block;font-size:11px;opacity:.72;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-daygroup::before{content:none;}',
      '.xsdd-haxis{position:relative;flex:1;min-height:0;box-sizing:border-box;display:flex;gap:22px;padding:76px 34px 44px;overflow-x:auto;overflow-y:hidden;background-image:linear-gradient(to right,color-mix(in srgb,currentColor 7%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in srgb,currentColor 7%,transparent) 1px,transparent 1px);background-size:88px 88px;}',
      '.xsdd-haxis-line{position:absolute;left:34px;right:34px;top:48px;height:3px;border-radius:3px;background:linear-gradient(90deg,#FFD400,#FF4D6D,#00D1FF,#7C4DFF,#00E38C);opacity:.85;}',
      '.xsdd-haxis-item{position:relative;flex:none;width:268px;border:none;background:transparent;padding:0;cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;}',
      '.xsdd-haxis-dot{position:absolute;left:50%;top:-37px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--tone);border:2.5px solid var(--xsdd-ink);box-shadow:0 0 0 5px color-mix(in srgb,var(--tone) 20%,transparent);z-index:2;transition:transform .16s cubic-bezier(.34,1.56,.64,1);}',
      '.xsdd-haxis-item:hover .xsdd-haxis-dot{transform:scale(1.3);}',
      '.xsdd-haxis-stem{position:absolute;left:50%;top:-28px;width:2px;height:28px;margin-left:-1px;background:var(--tone);opacity:.55;}',
      '.xsdd-haxis-card{display:flex;flex-direction:column;gap:7px;padding:13px 15px;border-radius:18px;border:2.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);box-shadow:4px 4px 0 var(--xsdd-ink);transition:transform .16s cubic-bezier(.34,1.56,.64,1),box-shadow .16s ease,border-color .16s ease;}',
      '.xsdd-haxis-item:hover .xsdd-haxis-card{border-color:#FFD400;box-shadow:6px 6px 0 var(--xsdd-ink);}',
      '.xsdd-haxis-card[data-active="true"]{box-shadow:inset 3px 0 0 #FFD400,3px 3px 0 var(--xsdd-ink);}',
      '.xsdd-node[data-picked="true"]{filter:drop-shadow(0 0 7px rgba(0,209,255,.95));}',
      '.xsdd-haxis-card[data-picked="true"]{border-color:#00D1FF;box-shadow:0 0 0 3px rgba(0,209,255,.4),3px 3px 0 var(--xsdd-ink);}',
      '.xsdd-haxis-time{font-size:10px;font-weight:700;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-haxis-title{font-size:12.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-haxis-body{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}',
      '.xsdd-haxis--center{height:560px;min-height:560px;padding:0 34px;overflow-y:auto;align-items:flex-start;}',
      '.xsdd-axis-edges{position:absolute;left:0;top:0;overflow:visible;}',
      '.xsdd-timeline{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;}',
      '.xsdd-trash{display:flex;flex-direction:column;gap:8px;padding:14px 18px 18px;overflow:auto;max-height:62vh;}',
      '.xsdd-trash-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1.5px solid var(--dsw-alias-border-l1);}',
      '.xsdd-trash-title{flex:1;min-width:0;font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xsdd-trash-at{font-size:10.5px;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-trash-empty{padding:24px 0;text-align:center;font-size:12px;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-timeline-bar{flex:none;display:flex;align-items:center;gap:8px;padding:8px 34px 0;}',
      '.xsdd-linkmode{border:1.5px solid var(--xsdd-ink);background:transparent;color:inherit;font:inherit;font-size:11px;font-weight:700;padding:4px 12px;border-radius:999px;cursor:pointer;opacity:.7;}',
      '.xsdd-linkmode[data-on="true"]{background:#FFD400;color:#101014;opacity:1;border-color:#101014;}',
      '.xsdd-timeline-hint{font-size:10.5px;color:var(--dsw-alias-label-secondary);}',
      '.xsdd-haxis--station{display:block;padding:0;overflow:auto;height:100%;}',
      '.xsdd-station{position:absolute;width:268px;border:none;background:transparent;padding:0;cursor:grab;font:inherit;color:inherit;text-align:left;display:flex;flex-direction:column;}',
      '.xsdd-station .xsdd-haxis-card{height:152px;overflow:hidden;}',
      '.xsdd-station:active{cursor:grabbing;}',
      '.xsdd-haxis--center .xsdd-haxis-line{top:260px;}',
      '.xsdd-haxis-item--center{padding-top:260px;height:100%;}',
      '.xsdd-haxis-item--center .xsdd-haxis-dot{top:251px;}',
      '.xsdd-haxis-item--center .xsdd-haxis-stem{top:260px;height:30px;}',
      '.xsdd-haxis-card--float{position:relative;transform:translate(var(--ox,0px),var(--oy,0px));transition:transform .16s cubic-bezier(.34,1.56,.64,1),border-color .16s ease,box-shadow .16s ease;}',
      '.xsdd-haxis-item[data-hover="true"] .xsdd-haxis-card--float{transform:translate(var(--ox,0px),var(--oy,0px)) scale(1.06);}',
      '.xsdd-haxis-card[data-hover="true"]{border-color:#FFD400;box-shadow:0 0 0 3px rgba(255,212,0,.3),6px 6px 0 var(--xsdd-ink);transform:translate(var(--ox,0px),var(--oy,0px)) scale(1.06);}',
      '.xsdd-haxis-card[data-anchor="true"]{border-color:#FFD400;box-shadow:0 0 0 4px rgba(255,212,0,.45),6px 6px 0 var(--xsdd-ink);animation:xsdd-anchor-pulse 1.2s ease-in-out infinite;}',
      '@keyframes xsdd-anchor-pulse{0%,100%{box-shadow:0 0 0 4px rgba(255,212,0,.45),6px 6px 0 var(--xsdd-ink);}50%{box-shadow:0 0 0 9px rgba(255,212,0,.16),6px 6px 0 var(--xsdd-ink);}}',
      '.xsdd-haxis-card[data-dragging="true"]{opacity:.92;}',
      '.xsdd-haxis-tail{position:absolute;left:50%;bottom:-13px;margin-left:-12px;width:24px;height:24px;border-radius:50%;border:2px solid var(--xsdd-ink);background:var(--tone);color:#101014;font:inherit;font-size:15px;font-weight:800;line-height:1;cursor:crosshair;padding:0;opacity:0;pointer-events:none;transition:opacity .14s ease;}',
      '.xsdd-haxis-card:hover .xsdd-haxis-tail{opacity:1;pointer-events:auto;}',
      '.xsdd-zoombox{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:6;display:flex;flex-direction:row;gap:6px;align-items:center;padding:4px 6px;border-radius:999px;border:1.5px solid var(--xsdd-ink);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,transparent);backdrop-filter:blur(6px);box-shadow:3px 3px 0 var(--xsdd-ink);}',
      '.xsdd-zoombox button{height:26px;min-width:30px;border-radius:999px;border:none;background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:800;cursor:pointer;padding:0 8px;}',
      '.xsdd-zoombox button:hover{color:#FFD400;}',
      '.xsdd-line::before{content:"";position:absolute;left:28px;top:22px;bottom:26px;width:2px;border-radius:2px;background:linear-gradient(180deg,#FFD400,#FF4D6D,#00D1FF,#7C4DFF,#00E38C);opacity:.38;}',
      '.xsdd-error{font-size:12px;color:#FF4D6D;padding:10px 14px;}',
    ].join('\n');

    function makeStore(initial) {
      let value = initial;
      const listeners = new Set();
      return {
        get() { return value; },
        set(next) {
          if (Object.is(next, value)) return;
          value = next;
          for (const listener of Array.from(listeners)) listener();
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
      };
    }

    function useStore(store) {
      return React.useSyncExternalStore(store.subscribe, store.get, store.get);
    }

    function textOf(value) {
      return typeof value === 'string' ? value : '';
    }

    function relativeTime(iso, t) {
      const then = Date.parse(iso);
      if (!Number.isFinite(then)) return '';
      const delta = Date.now() - then;
      if (delta < 60_000) return '刚刚';
      if (delta < 3_600_000) return `${Math.floor(delta / 60_000)} 分钟前`;
      if (delta < 86_400_000) return `${Math.floor(delta / 3_600_000)} 小时前`;
      return `${Math.floor(delta / 86_400_000)} 天前`;
    }

    function dayKey(iso) {
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '未知日期';
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    function kindColor(kind) {
      return KIND_COLOR[kind] ?? KIND_COLOR.note;
    }

    function shotSrc(shotPath) {
      if (/^https?:\/\//iu.test(shotPath)) return shotPath;
      return `${SHOT}${encodeURIComponent(shotPath)}`;
    }

    function nodeWidth(title) {
      const length = Array.from(String(title)).reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 2 : 1), 0);
      return Math.min(252, Math.max(108, 46 + length * 7.2));
    }

    const NODE_HEIGHT = 46;

    async function fetchState() {
      try {
        const response = await fetch(API, { headers: { accept: 'application/json' } });
        const payload = await response.json();
        if (payload && payload.ok && payload.state) return payload.state;
        return null;
      } catch {
        return null;
      }
    }

    async function postOp(payload) {
      try {
        const response = await fetch(API, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        });
        return await response.json();
      } catch (error) {
        return { ok: false, error: String(error?.message ?? error) };
      }
    }

    function readJson(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    }

    function writeJson(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage is optional */ }
    }

    /** Shared diary state for the capsule and the workbench. */
    function createDiaryStore() {
      const store = makeStore({ state: null, error: false, loading: true });
      let inFlight = false;
      const refresh = async () => {
        if (inFlight) return;
        inFlight = true;
        const state = await fetchState();
        inFlight = false;
        if (state === null) {
          const current = store.get();
          store.set({ state: current.state, error: true, loading: false });
          return;
        }
        store.set({ state, error: false, loading: false });
      };
      return { store, refresh };
    }

    class DiaryBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }

      static getDerivedStateFromError(error) {
        return { error };
      }

      componentDidCatch(error, info) {
        try {
          postOp({
            op: 'log',
            message: `${this.props.label || 'diary'}: ${String(error && error.message ? error.message : error)}`,
            stack: `${String(error && error.stack ? error.stack : '')}\n--- componentStack ---\n${String(info && info.componentStack ? info.componentStack : '')}`,
          });
        } catch {
          /* diagnostics are best-effort */
        }
      }

      render() {
        const error = this.state.error;
        if (!error) return this.props.children;
        const message = String(error && error.message ? error.message : error);
        return h('div', {
          style: { padding: '22px', display: 'flex', flexDirection: 'column', gap: '10px', color: 'var(--dsw-alias-label-primary)' },
        }, [
          h('div', { key: 'title', style: { fontSize: '14px', fontWeight: 700 } }, `「${this.props.label || '开发者日记'}」崩了`),
          h('pre', { key: 'msg', style: { fontSize: '11px', lineHeight: 1.6, whiteSpace: 'pre-wrap', color: '#FF4D6D', margin: 0 } }, message),
          h('div', { key: 'hint', style: { fontSize: '11.5px', color: 'var(--dsw-alias-label-secondary)' } }, '错误已写进 ~/.dsh/dev-diary/errors.log'),
          h('button', {
            key: 'retry',
            type: 'button',
            className: 'xsdd-btn',
            style: { alignSelf: 'flex-start' },
            onClick: () => this.setState({ error: null }),
          }, '重试'),
        ]);
      }
    }

    function KindChip(props) {
      const { kind, t } = props;
      return h('span', {
        className: 'xsdd-chip',
        style: { background: kindColor(kind) },
        title: t(`kind.${kind}`),
      }, t(`kind.${kind}`));
    }

    function DiaryGlyph(props) {
      const size = props.size || 18;
      const active = props.active === true;
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        'aria-hidden': 'true',
        style: {
          display: 'block',
          pointerEvents: 'none',
          color: active ? 'var(--dsw-alias-brand-primary)' : 'currentColor',
        },
      }, [
        h('rect', { key: 'body', x: 4, y: 4.6, width: 15.8, height: 14.8, rx: 4.2, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7 }),
        h('path', { key: 'l1', d: 'M8 9.8h8M8 13.2h5', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('circle', { key: 'dot', cx: 17.4, cy: 6.6, r: 2.5, fill: '#FFD400', stroke: 'currentColor', strokeWidth: 1.4 }),
      ]);
    }

    function CapsuleButton(props) {
      const { store, refresh, t, selectPanel } = props;
      const snapshot = useStore(store);
      const state = snapshot.state;
      const nodes = state?.nodes ?? [];
      const recording = state?.settings?.recording === true;
      const [open, setOpen] = useState(false);
      const popRef = useRef(null);

      const readPanelInfo = typeof props.usePanelInfo === 'function'
        ? props.usePanelInfo
        : (selector) => selector({});
      const activePanelId = readPanelInfo((info) => (info && info.activePanelId ? info.activePanelId : 'conversation'));
      const visible = activePanelId === 'conversation';

      const toggle = useCallback(() => {
        if (!open) refresh();
        setOpen((value) => !value);
      }, [open, refresh]);

      useEffect(() => {
        if (visible || !open) return;
        setOpen(false);
      }, [visible, open]);

      useEffect(() => {
        if (!open) return undefined;
        const onDown = (event) => {
          const pop = popRef.current;
          const pod = document.querySelector('[data-xsdd-pod="1"]');
          if (pop && pop.contains(event.target)) return;
          if (pod && pod.contains(event.target)) return;
          setOpen(false);
        };
        const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
        document.addEventListener('pointerdown', onDown, true);
        document.addEventListener('keydown', onKey, true);
        return () => {
          document.removeEventListener('pointerdown', onDown, true);
          document.removeEventListener('keydown', onKey, true);
        };
      }, [open]);

      const recent = useMemo(() => nodes
        .slice()
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .slice(0, 6), [nodes]);

      const setRecording = async (next) => {
        await postOp({ op: 'record', on: next });
        refresh();
      };

      if (!visible) return null;

      const pod = h('button', {
        key: 'pod',
        type: 'button',
        className: 'xsdd-pod',
        'data-xsdd-pod': '1',
        'data-open': open ? 'true' : 'false',
        'data-rec': recording ? 'true' : 'false',
        title: t('capsule.title'),
        onClick: toggle,
      }, [
        h('span', { key: 'win', className: 'xsdd-pod-window' }, [
          h('span', { key: 'core', className: 'xsdd-pod-core' }),
          h('span', { key: 'glare', className: 'xsdd-pod-glare' }),
        ]),
        h('span', { key: 'text', className: 'xsdd-pod-text' }, [
          h('span', { key: 'name', className: 'xsdd-pod-name' }, t('capsule.label')),
          h('span', { key: 'state', className: 'xsdd-pod-state' }, recording ? 'REC · LIVE' : 'STANDBY'),
        ]),
        h('span', { key: 'sep', className: 'xsdd-pod-sep' }),
        h('span', { key: 'count', className: 'xsdd-pod-count' }, [
          h('b', { key: 'b' }, String(nodes.length)),
          h('i', { key: 'i' }, 'NODES'),
        ]),
        h('span', { key: 'leds', className: 'xsdd-pod-leds' }, [0, 1, 2].map((index) => h('i', {
          key: index,
          className: 'xsdd-pod-led',
          'data-on': recording || index < 2 ? 'true' : 'false',
        }))),
      ]);

      const dock = h('div', { key: 'dock', className: 'xsdd-pod-dock' }, pod);
      if (!open) return h(React.Fragment, null, h('style', { key: 'css' }, CSS), dock);

      const panel = h('div', { key: 'pop', ref: popRef, className: 'xsdd-pop', role: 'dialog', 'aria-label': t('pop.title') }, [
        h('div', { key: 'head', className: 'xsdd-pop-head' }, [
          h('div', { key: 'text' }, [
            h('h3', { key: 'h', className: 'xsdd-pop-title' }, [
              h('span', {
                key: 'mark',
                style: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '3px', background: '#FFD400', border: '1.5px solid #101014' },
              }),
              t('pop.title'),
            ]),
            h('p', { key: 'sub', className: 'xsdd-pop-sub' }, t('pop.subtitle')),
          ]),
          h('button', {
            key: 'x',
            type: 'button',
            className: 'xsdd-pop-x',
            title: t('pop.close'),
            onClick: () => setOpen(false),
          }, '×'),
        ]),
        h('div', { key: 'record', className: 'xsdd-record', 'data-on': recording ? 'true' : 'false' }, [
          h('button', {
            key: 'switch',
            type: 'button',
            role: 'switch',
            'aria-checked': recording,
            className: 'xsdd-switch',
            title: t('pop.record'),
            onClick: () => setRecording(!recording),
          }, h('span', { className: 'xsdd-switch-thumb' })),
          h('div', { key: 'body', className: 'xsdd-record-text' }, [
            h('div', { key: 'label', className: 'xsdd-record-label' }, `${t('pop.record')} · ${recording ? t('pop.record.on') : t('pop.record.off')}`),
            h('div', { key: 'hint', className: 'xsdd-record-hint' }, recording ? t('pop.hint.on') : t('pop.hint.off')),
          ]),
        ]),
        h('div', { key: 'section', className: 'xsdd-pop-section' }, `${t('pop.recent')} · ${nodes.length}`),
        recent.length === 0
          ? h('div', { key: 'empty', className: 'xsdd-empty' }, snapshot.error ? t('err.offline') : t('pop.empty'))
          : h('div', { key: 'list', className: 'xsdd-list' }, recent.map((node) => h('button', {
            key: node.id,
            type: 'button',
            className: 'xsdd-item',
            onClick: () => { setOpen(false); selectPanel(PANEL_ID); },
          }, [
            h('span', { key: 'bar', className: 'xsdd-item-bar', style: { background: kindColor(node.kind) } }),
            h('span', { key: 'main', className: 'xsdd-item-main' }, [
              h('div', { key: 't', className: 'xsdd-item-title' }, node.title),
              h('div', { key: 'm', className: 'xsdd-item-meta' }, [
                h('span', { key: 'k' }, t(`kind.${node.kind}`)),
                h('span', { key: 'd' }, relativeTime(node.createdAt, t)),
              ]),
            ]),
          ]))),
        h('div', { key: 'foot', className: 'xsdd-pop-foot' }, [
          h('button', {
            key: 'open',
            type: 'button',
            className: 'xsdd-btn',
            'data-primary': 'true',
            onClick: () => { setOpen(false); selectPanel(PANEL_ID); },
          }, t('pop.open')),
          h('button', {
            key: 'refresh',
            type: 'button',
            className: 'xsdd-btn',
            'data-ghost': 'true',
            onClick: () => refresh(),
          }, t('pop.refresh')),
        ]),
      ]);

      const drop = h('div', {
        key: 'drop',
        className: 'xsdd-drop',
        style: { top: '56px', left: '50%', transform: 'translateX(-50%)' },
      }, panel);

      return h(React.Fragment, null, h('style', { key: 'css' }, CSS), dock, drop);
    }

    /** Force-directed layout with drag support; positions persist in localStorage. */
    function useGraphLayout(nodes, edges) {
      const savedPositions = useRef(readJson(POS_KEY, {})).current;
      const sim = useRef({
        pos: new Map(),
        vel: new Map(),
        alpha: 1,
        raf: 0,
        drag: null,
        panning: false,
        pan: null,
        scale: 1,
        nodes: [],
        edges: [],
      });
      const [tick, setTick] = useState(0);

      const persist = useCallback(() => {
        const snapshot = {};
        for (const [id, point] of sim.current.pos.entries()) snapshot[id] = { x: Math.round(point.x), y: Math.round(point.y) };
        writeJson(POS_KEY, snapshot);
      }, []);

      const startLoop = useCallback(() => {
        const state = sim.current;
        if (state.raf !== 0) return;
        const step = () => {
          const s = sim.current;
          const list = s.nodes;
          const count = list.length;
          if (count === 0) { s.raf = 0; return; }
          if (s.alpha < 0.015 && s.drag === null) {
            s.raf = 0;
            persist();
            return;
          }
          const pos = s.pos;
          const vel = s.vel;
          const forces = new Map();
          for (const node of list) forces.set(node.id, { x: 0, y: 0 });
          for (let i = 0; i < count; i += 1) {
            for (let j = i + 1; j < count; j += 1) {
              const a = pos.get(list[i].id);
              const b = pos.get(list[j].id);
              if (!a || !b) continue;
              let dx = b.x - a.x;
              let dy = b.y - a.y;
              let distanceSq = dx * dx + dy * dy;
              if (distanceSq < 1) { dx = (i - j) * 0.7 + 0.4; dy = 0.4; distanceSq = 1; }
              if (distanceSq > 640_000) continue;
              const distance = Math.sqrt(distanceSq);
              const push = 42_000 / distanceSq;
              const fx = (dx / distance) * push;
              const fy = (dy / distance) * push;
              const fa = forces.get(list[i].id);
              const fb = forces.get(list[j].id);
              fa.x -= fx; fa.y -= fy;
              fb.x += fx; fb.y += fy;
            }
          }
          for (const edge of s.edges) {
            const a = pos.get(edge.from);
            const b = pos.get(edge.to);
            if (!a || !b) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            const target = 206;
            const strength = (distance - target) * 0.014;
            const fx = (dx / distance) * strength;
            const fy = (dy / distance) * strength;
            const fa = forces.get(edge.from);
            const fb = forces.get(edge.to);
            fa.x += fx; fa.y += fy;
            fb.x -= fx; fb.y -= fy;
          }
          for (const node of list) {
            const point = pos.get(node.id);
            const force = forces.get(node.id);
            if (!point || !force) continue;
            force.x -= point.x * 0.0016;
            force.y -= point.y * 0.0016;
          }
          for (const node of list) {
            if (s.drag !== null && s.drag.id === node.id) continue;
            const point = pos.get(node.id);
            const velocity = vel.get(node.id) ?? { x: 0, y: 0 };
            const force = forces.get(node.id);
            velocity.x = (velocity.x + force.x * s.alpha) * 0.86;
            velocity.y = (velocity.y + force.y * s.alpha) * 0.86;
            vel.set(node.id, velocity);
            point.x += Math.max(-24, Math.min(24, velocity.x));
            point.y += Math.max(-24, Math.min(24, velocity.y));
          }
          s.alpha *= 0.982;
          setTick((value) => value + 1);
          s.raf = window.requestAnimationFrame(step);
        };
        state.raf = window.requestAnimationFrame(step);
      }, [persist]);

      useEffect(() => {
        const state = sim.current;
        state.nodes = nodes;
        state.edges = edges;
        const alive = new Set(nodes.map((node) => node.id));
        for (const id of Array.from(state.pos.keys())) {
          if (!alive.has(id)) {
            state.pos.delete(id);
            state.vel.delete(id);
          }
        }
        let index = 0;
        for (const node of nodes) {
          if (!state.pos.has(node.id)) {
            const saved = savedPositions[node.id];
            const angle = index * 2.39996 + 0.4;
            const radius = 120 + 46 * Math.sqrt(index + 1);
            state.pos.set(node.id, saved
              ? { x: Number(saved.x) || 0, y: Number(saved.y) || 0 }
              : { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
            state.vel.set(node.id, { x: 0, y: 0 });
          }
          index += 1;
        }
        if (!state.pan) state.pan = { x: 0, y: 0 };
        state.alpha = Math.max(state.alpha, 0.55);
        startLoop();
      }, [nodes, edges, savedPositions, startLoop]);

      useEffect(() => () => {
        const state = sim.current;
        if (state.raf !== 0) window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      }, []);

      const reset = useCallback(() => {
        const state = sim.current;
        state.pos.clear();
        state.vel.clear();
        state.nodes.forEach((node, index) => {
          const angle = index * 2.39996 + 0.4;
          const radius = 120 + 46 * Math.sqrt(index + 1);
          state.pos.set(node.id, { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
          state.vel.set(node.id, { x: 0, y: 0 });
        });
        writeJson(POS_KEY, {});
        state.alpha = 1;
        startLoop();
      }, [startLoop]);

      return { sim, tick, startLoop, persist, reset };
    }

    function NodeGraph(props) {
      const { nodes, edges, selectedId, onSelect, onLink, onRemoveLink, onRenameNode, onEditNode, onRemoveNode, selection, onSetSelection, showGroups, nodeGroups, onRenameNodeGroup, onDeleteNodeGroup, t } = props;
      const hostRef = useRef(null);
      const { sim, tick, startLoop, persist, reset } = useGraphLayout(nodes, edges);
      const [, setViewportTick] = useState(0);
      const draggingRef = useRef(null);
      const linkRef = useRef(null);
      const [pendingLink, setPendingLink] = useState(null);
      const [hoverId, setHoverId] = useState(null);
      const [hoverEdge, setHoverEdge] = useState(null);
      const [edgeMenu, setEdgeMenu] = useState(null);
      const [nodeMenu, setNodeMenu] = useState(null);
      const [renaming, setRenaming] = useState(null);
      const [armed, setArmed] = useState(null);
      const [marquee, setMarquee] = useState(null);
      const marqueeRef = useRef(null);
      const [tagLinks, setTagLinks] = useState(() => {
        const saved = readJson('xs-dev-diary:tag-links', null);
        return Array.isArray(saved) ? saved : [];
      });
      const [tagAnchor, setTagAnchor] = useState(null);
      const [tagMenu, setTagMenu] = useState(null);
      const saveTagLinks = useCallback((next) => {
        setTagLinks(next);
        writeJson('xs-dev-diary:tag-links', next);
      }, []);
      const pointerRef = useRef({ x: 0, y: 0 });

      const toWorld = useCallback((event) => {
        const host = hostRef.current;
        const state = sim.current;
        if (!host) return { x: 0, y: 0 };
        const pan = state.pan ?? { x: 0, y: 0 };
        const scale = state.scale || 1;
        const box = host.getBoundingClientRect();
        return {
          x: (event.clientX - box.left - pan.x) / scale,
          y: (event.clientY - box.top - pan.y) / scale,
        };
      }, [sim]);

      const hitTest = useCallback((world) => {
        const state = sim.current;
        for (const node of state.nodes) {
          const point = state.pos.get(node.id);
          if (!point) continue;
          const width = nodeWidth(node.title);
          if (Math.abs(world.x - point.x) <= width / 2 && Math.abs(world.y - point.y) <= NODE_HEIGHT / 2) return node.id;
        }
        return null;
      }, [sim]);

      useEffect(() => {
        const host = hostRef.current;
        if (!host) return undefined;
        const box = host.getBoundingClientRect();
        const state = sim.current;
        if (state.pan === null || (state.pan.x === 0 && state.pan.y === 0)) {
          state.pan = { x: box.width / 2, y: box.height / 2 };
          setViewportTick((value) => value + 1);
        }
        const onWheel = (event) => {
          event.preventDefault();
          const next = Math.max(0.32, Math.min(2.2, state.scale * (event.deltaY > 0 ? 0.92 : 1.08)));
          const rect = host.getBoundingClientRect();
          const pointerX = event.clientX - rect.left;
          const pointerY = event.clientY - rect.top;
          const worldX = (pointerX - state.pan.x) / state.scale;
          const worldY = (pointerY - state.pan.y) / state.scale;
          state.scale = next;
          state.pan = { x: pointerX - worldX * next, y: pointerY - worldY * next };
          setViewportTick((value) => value + 1);
        };
        host.addEventListener('wheel', onWheel, { passive: false });
        return () => host.removeEventListener('wheel', onWheel);
      }, [sim]);

      useEffect(() => {
        const onMove = (event) => {
          const state = sim.current;
          if (marqueeRef.current) {
            const m = marqueeRef.current;
            m.x1 = event.clientX;
            m.y1 = event.clientY;
            if (!m.moved && Math.abs(m.x1 - m.x0) + Math.abs(m.y1 - m.y0) > 8) m.moved = true;
            setMarquee({ x0: m.x0, y0: m.y0, x1: m.x1, y1: m.y1 });
            return;
          }
          if (armed !== null) {
            pointerRef.current = toWorld(event);
            setViewportTick((value) => value + 1);
            return;
          }
          if (linkRef.current !== null) {
            const world = toWorld(event);
            linkRef.current.x = world.x;
            linkRef.current.y = world.y;
            const hit = hitTest(world);
            linkRef.current.hit = hit !== null && hit !== linkRef.current.fromId ? hit : null;
            setHoverId(linkRef.current.hit);
            setViewportTick((value) => value + 1);
            return;
          }
          if (draggingRef.current !== null) {
            const host = hostRef.current;
            if (!host) return;
            const box = host.getBoundingClientRect();
            const world = {
              x: (event.clientX - box.left - state.pan.x) / state.scale,
              y: (event.clientY - box.top - state.pan.y) / state.scale,
            };
            const point = state.pos.get(draggingRef.current.id);
            if (point) { point.x = world.x; point.y = world.y; }
            state.alpha = Math.max(state.alpha, 0.25);
            startLoop();
            setViewportTick((value) => value + 1);
            return;
          }
          if (state.panning) {
            state.pan = { x: state.pan.x + event.movementX, y: state.pan.y + event.movementY };
            setViewportTick((value) => value + 1);
          }
        };
        const onUp = (event) => {
          const state = sim.current;
          if (marqueeRef.current) {
            const m = marqueeRef.current;
            marqueeRef.current = null;
            setMarquee(null);
            if (m.moved) {
              const host = hostRef.current;
              const left = Math.min(m.x0, m.x1);
              const right = Math.max(m.x0, m.x1);
              const top = Math.min(m.y0, m.y1);
              const bottom = Math.max(m.y0, m.y1);
              const hits = [];
              if (host) {
                for (const node of host.querySelectorAll('[data-node-id]')) {
                  const rect = node.getBoundingClientRect();
                  if (rect.right > left && rect.left < right && rect.bottom > top && rect.top < bottom) {
                    hits.push(node.getAttribute('data-node-id'));
                  }
                }
              }
              if (typeof onSetSelection === 'function') onSetSelection(hits);
            }
            event.preventDefault();
            return;
          }
          if (linkRef.current !== null) {
            const draft = linkRef.current;
            linkRef.current = null;
            setHoverId(null);
            if (draft.hit !== null && draft.hit !== undefined) {
              setPendingLink({ fromId: draft.fromId, toId: draft.hit });
            }
            setViewportTick((value) => value + 1);
            return;
          }
          if (draggingRef.current !== null) {
            draggingRef.current = null;
            state.drag = null;
            persist();
          }
          if (state.panning) {
            state.panning = false;
            setViewportTick((value) => value + 1);
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, [sim, startLoop, persist, toWorld, hitTest, armed]);

      useEffect(() => {
        if (pendingLink === null && armed === null && edgeMenu === null) return undefined;
        const onKey = (event) => {
          if (event.key !== 'Escape') return;
          setPendingLink(null);
          setArmed(null);
          setEdgeMenu(null);
        };
        document.addEventListener('keydown', onKey, true);
        return () => document.removeEventListener('keydown', onKey, true);
      }, [pendingLink, armed, edgeMenu]);

      const state = sim.current;
      const pan = state.pan ?? { x: 0, y: 0 };
      const scale = state.scale ?? 1;
      const nodeById = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
      const hotIds = useMemo(() => {
        const set = new Set();
        if (selectedId === null) return set;
        for (const edge of edges) {
          if (edge.from === selectedId) set.add(edge.id);
          if (edge.to === selectedId) set.add(edge.id);
        }
        return set;
      }, [edges, selectedId]);

      const controlOf = (from, to) => {
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.sqrt(dx * dx + dy * dy) || 1;
        const bend = Math.min(52, length * 0.18);
        return { x: midX - (dy / length) * bend, y: midY + (dx / length) * bend };
      };

      const geometry = new Map();
      for (const edge of edges) {
        const from = state.pos.get(edge.from);
        const to = state.pos.get(edge.to);
        if (!from || !to) continue;
        const control = controlOf(from, to);
        geometry.set(edge.id, {
          from,
          to,
          fromId: edge.from,
          toId: edge.to,
          mid: {
            x: 0.25 * from.x + 0.5 * control.x + 0.25 * to.x,
            y: 0.25 * from.y + 0.5 * control.y + 0.25 * to.y,
          },
        });
      }

      const beginDrag = (event, node) => {
        event.stopPropagation();
        if (event.button !== 0) return;
        event.preventDefault();
        if (armed !== null) {
          const item = geometry.get(armed.edgeId);
          if (item && node.id !== item.toId) {
            setPendingLink({ fromId: item.toId, toId: node.id, branchFrom: armed.edgeId });
          }
          setArmed(null);
          return;
        }
        onSelect(node.id);
        draggingRef.current = { id: node.id };
        sim.current.drag = { id: node.id };
        sim.current.alpha = Math.max(sim.current.alpha, 0.5);
        startLoop();
      };

      const beginLink = (event, node) => {
        event.stopPropagation();
        event.preventDefault();
        const world = toWorld(event);
        linkRef.current = { fromId: node.id, x: world.x, y: world.y, hit: null };
        setViewportTick((value) => value + 1);
      };

      const beginPan = (event) => {
        if (event.button === 2) {
          marqueeRef.current = {
            x0: event.clientX,
            y0: event.clientY,
            x1: event.clientX,
            y1: event.clientY,
            moved: false,
          };
          setMarquee({ x0: event.clientX, y0: event.clientY, x1: event.clientX, y1: event.clientY });
          event.preventDefault();
          return;
        }
        if (event.button !== 0) return;
        if (pendingLink !== null) {
          setPendingLink(null);
          return;
        }
        if (armed !== null) {
          setArmed(null);
          return;
        }
        sim.current.panning = true;
        setViewportTick((value) => value + 1);
      };

      const zoomBy = (factor) => {
        const current = sim.current;
        current.scale = Math.max(0.32, Math.min(2.2, current.scale * factor));
        setViewportTick((value) => value + 1);
      };

      const edgePath = (edge) => {
        const item = geometry.get(edge.id);
        if (!item) return '';
        const parent = typeof edge.branchFrom === 'string' ? geometry.get(edge.branchFrom) : null;
        const start = parent ? parent.mid : item.from;
        const control = controlOf(start, item.to);
        return `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${item.to.x} ${item.to.y}`;
      };

      const link = linkRef.current;
      const linkFrom = link === null ? null : state.pos.get(link.fromId);
      const fromNode = pendingLink === null ? null : nodeById.get(pendingLink.fromId);
      const toNode = pendingLink === null ? null : nodeById.get(pendingLink.toId);
      const anchorPoint = (() => {
        if (pendingLink === null) return null;
        const point = state.pos.get(pendingLink.toId);
        const host = hostRef.current;
        if (!point || !host) return null;
        const box = host.getBoundingClientRect();
        return {
          x: box.left + pan.x + point.x * scale + 26,
          y: box.top + pan.y + point.y + 14,
        };
      })();

      const tagGroups = (() => {
        if (showGroups === false || !Array.isArray(nodeGroups) || nodeGroups.length === 0) return [];
        const out = [];
        for (const group of nodeGroups) {
          const members = (group.members || []).filter((id) => sim.current.pos.has(id) && nodes.some((node) => node.id === id));
          if (members.length < 1) continue;
          let minX = Infinity;
          let minY = Infinity;
          let maxX = -Infinity;
          let maxY = -Infinity;
          for (const id of members) {
            const point = sim.current.pos.get(id);
            minX = Math.min(minX, point.x);
            maxX = Math.max(maxX, point.x + 170);
            minY = Math.min(minY, point.y);
            maxY = Math.max(maxY, point.y + 46);
          }
          out.push({
            tag: group.name,
            groupId: group.id,
            color: group.color || '#00D1FF',
            count: members.length,
            ids: members,
            cx: (minX + maxX) / 2,
            cy: (minY + maxY) / 2,
            rx: Math.max(140, (maxX - minX) / 2 + 40),
            ry: Math.max(80, (maxY - minY) / 2 + 34),
          });
        }
        return out;
      })();

      return h('div', { className: 'xsdd-canvas', ref: hostRef }, [
        marquee !== null && Math.abs(marquee.x1 - marquee.x0) + Math.abs(marquee.y1 - marquee.y0) > 4 ? h('div', {
          key: 'marquee',
          style: {
            position: 'fixed',
            left: `${Math.min(marquee.x0, marquee.x1)}px`,
            top: `${Math.min(marquee.y0, marquee.y1)}px`,
            width: `${Math.abs(marquee.x1 - marquee.x0)}px`,
            height: `${Math.abs(marquee.y1 - marquee.y0)}px`,
            border: '1.5px dashed #FFD400',
            background: 'rgba(255,212,0,.1)',
            borderRadius: '4px',
            pointerEvents: 'none',
            zIndex: 30,
          },
        }) : null,
        h('svg', {
          key: 'svg',
          className: 'xsdd-svg',
          'data-panning': sim.current.panning ? 'true' : 'false',
          onPointerDown: beginPan,
        }, [
          h('g', { key: 'world', transform: `translate(${pan.x},${pan.y}) scale(${scale})` }, [
            h('g', { key: 'taggroups' }, showGroups === false ? null : tagGroups.map((group) => h('g', { key: `tg-${group.tag}` }, [
              h('ellipse', {
                key: 'ring',
                cx: group.cx,
                cy: group.cy,
                rx: group.rx,
                ry: group.ry,
                fill: group.color,
                fillOpacity: 0.05,
                stroke: group.color,
                strokeWidth: tagAnchor === group.tag ? 4 : 2.2,
                strokeDasharray: '11 10',
                style: {
                  pointerEvents: 'stroke',
                  cursor: 'pointer',
                  filter: `drop-shadow(0 0 8px ${group.color}90)`,
                },
                onClick: (event) => {
                  if (tagAnchor === null || tagAnchor === group.tag) return;
                  event.stopPropagation();
                  const exists = tagLinks.some((link) => (link.from === tagAnchor && link.to === group.tag) || (link.from === group.tag && link.to === tagAnchor));
                  if (!exists) {
                    saveTagLinks([...tagLinks, { id: `tl-${Date.now()}`, from: tagAnchor, to: group.tag }]);
                  }
                  setTagAnchor(null);
                },
                onContextMenu: (event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setTagMenu({ tag: group.tag, groupId: group.groupId, x: event.clientX, y: event.clientY });
                },
              }),
              h('text', {
                key: 'label',
                x: group.cx,
                y: group.cy - group.ry - 12,
                textAnchor: 'middle',
                style: { fontSize: '13px', fontWeight: 800, fill: group.color, pointerEvents: 'none' },
              }, `${String(group.tag).slice(0, 14)} · ${group.count}${tagAnchor === group.tag ? ' ←' : ''}`),
            ]))),
            h('g', { key: 'taglinks' }, showGroups === false ? null : tagLinks.map((link) => {
              const a = tagGroups.find((group) => group.tag === link.from);
              const b = tagGroups.find((group) => group.tag === link.to);
              if (!a || !b) return null;
              return h('g', { key: link.id }, [
                h('line', {
                  key: 'hit',
                  x1: a.cx,
                  y1: a.cy,
                  x2: b.cx,
                  y2: b.cy,
                  stroke: 'transparent',
                  strokeWidth: 20,
                  style: { pointerEvents: 'stroke', cursor: 'pointer' },
                  onContextMenu: (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    saveTagLinks(tagLinks.filter((item) => item.id !== link.id));
                  },
                }),
                h('line', {
                  key: 'line',
                  x1: a.cx,
                  y1: a.cy,
                  x2: b.cx,
                  y2: b.cy,
                  stroke: '#FF4D6D',
                  strokeWidth: 2.6,
                  strokeDasharray: '4 6',
                  strokeLinecap: 'round',
                  style: { pointerEvents: 'none', filter: 'drop-shadow(0 0 6px rgba(255,77,109,.8))' },
                }),
              ]);
            })),
            h('g', { key: 'rings', className: 'xsdd-rings' }, [200, 360, 520, 700].map((radius) => h('circle', {
              key: radius,
              cx: 0,
              cy: 0,
              r: radius,
            }))),
            edges.map((edge) => {
              const from = nodeById.get(edge.from);
              const to = nodeById.get(edge.to);
              if (!from || !to) return null;
              const pathData = edgePath(edge);
              return h('g', { key: edge.id }, [
                h('path', {
                  key: 'line',
                  className: 'xsdd-edge',
                  d: pathData,
                  'data-hot': hotIds.has(edge.id) ? 'true' : 'false',
                  'data-hover': hoverEdge === edge.id ? 'true' : 'false',
                }),
                h('path', {
                  key: 'hit',
                  className: 'xsdd-edge-hit',
                  d: pathData,
                  fill: 'none',
                  stroke: 'transparent',
                  strokeWidth: 18,
                  style: { pointerEvents: 'stroke' },
                  onPointerEnter: () => setHoverEdge(edge.id),
                  onPointerLeave: () => setHoverEdge((current) => (current === edge.id ? null : current)),
                  onContextMenu: (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setEdgeMenu({ edgeId: edge.id, x: event.clientX, y: event.clientY });
                  },
                }),
              ]);
            }),
            armed !== null ? (() => {
              const item = geometry.get(armed.edgeId);
              if (!item) return null;
              return h('path', {
                key: 'armed-link',
                d: `M ${item.mid.x} ${item.mid.y} L ${pointerRef.current.x} ${pointerRef.current.y}`,
                fill: 'none',
                stroke: '#FFD400',
                strokeWidth: 2.4,
                strokeDasharray: '7 6',
                opacity: 0.9,
              });
            })() : null,
            link !== null && linkFrom ? (() => {
              const snap = link.hit ? state.pos.get(link.hit) : null;
              const endX = snap ? snap.x : link.x;
              const endY = snap ? snap.y : link.y;
              return [
                h('path', {
                  key: 'draft-link',
                  d: `M ${linkFrom.x} ${linkFrom.y} L ${endX} ${endY}`,
                  fill: 'none',
                  stroke: '#FFD400',
                  strokeWidth: snap ? 3.4 : 2.4,
                  strokeDasharray: snap ? '0' : '7 6',
                  opacity: 0.95,
                }),
                h('circle', {
                  key: 'draft-head',
                  cx: endX,
                  cy: endY,
                  r: snap ? 8 : 5,
                  fill: '#FFD400',
                  stroke: 'var(--dsw-alias-label-primary)',
                  strokeWidth: 1.8,
                }),
              ];
            })() : null,
            nodes.map((node) => {
              const point = state.pos.get(node.id);
              if (!point) return null;
              const width = nodeWidth(node.title);
              const selected = node.id === selectedId;
              const targeted = node.id === hoverId;
              const color = kindColor(node.kind);
              return h('g', {
                key: node.id,
                className: 'xsdd-node',
                'data-node-id': node.id,
                'data-picked': selection && selection.has(node.id) ? 'true' : 'false',
                transform: `translate(${point.x},${point.y})`,
                onPointerDown: (event) => beginDrag(event, node),
                onContextMenu: (event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setNodeMenu({ id: node.id, x: event.clientX, y: event.clientY });
                },
              }, [
                h('g', {
                  key: 'inner',
                  style: {
                    transform: targeted ? 'scale(1.14)' : 'scale(1)',
                    transformOrigin: '0px 0px',
                    transition: 'transform .16s cubic-bezier(.34,1.56,.64,1)',
                  },
                }, [
                  targeted ? h('rect', {
                    key: 'glow',
                    x: -width / 2 - 9,
                    y: -NODE_HEIGHT / 2 - 9,
                    width: width + 18,
                    height: NODE_HEIGHT + 18,
                    rx: (NODE_HEIGHT + 18) / 2,
                    fill: 'none',
                    stroke: '#FFD400',
                    strokeWidth: 2.5,
                    strokeDasharray: '7 6',
                    opacity: 0.95,
                  }) : null,
                h('rect', {
                  key: 'shadow',
                  className: 'xsdd-node-shadow',
                  x: -width / 2 + (selected ? 5 : 3),
                  y: -NODE_HEIGHT / 2 + (selected ? 5 : 3),
                  width,
                  height: NODE_HEIGHT,
                  rx: NODE_HEIGHT / 2,
                  fill: 'var(--dsw-alias-label-primary)',
                  opacity: selected ? 1 : 0.85,
                }),
                h('rect', {
                  key: 'body',
                  x: -width / 2,
                  y: -NODE_HEIGHT / 2,
                  width,
                  height: NODE_HEIGHT,
                  rx: NODE_HEIGHT / 2,
                  fill: color,
                  stroke: targeted ? '#FFD400' : (selected ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-label-primary)'),
                  strokeWidth: targeted ? 4 : (selected ? 3.4 : 2.2),
                }),
                h('text', {
                  key: 'title',
                  className: 'xsdd-node-label',
                  x: 0,
                  y: -1,
                  textAnchor: 'middle',
                }, node.title.length > 18 ? `${node.title.slice(0, 17)}…` : node.title),
                h('text', {
                  key: 'kind',
                  className: 'xsdd-node-kind',
                  x: 0,
                  y: 13,
                  textAnchor: 'middle',
                }, String(t(`kind.${node.kind}`)).toUpperCase()),
                h('circle', {
                  key: 'handle-hit',
                  className: 'xsdd-handle',
                  cx: width / 2 + 18,
                  cy: 0,
                  r: 25,
                  fill: 'transparent',
                  onPointerDown: (event) => beginLink(event, node),
                }),
                h('circle', {
                  key: 'handle',
                  className: 'xsdd-handle',
                  cx: width / 2 + 18,
                  cy: 0,
                  r: 15,
                  fill: color,
                  stroke: 'var(--dsw-alias-label-primary)',
                  strokeWidth: 2.4,
                  pointerEvents: 'none',
                }),
                h('text', {
                  key: 'handlemark',
                  className: 'xsdd-handle',
                  x: width / 2 + 18,
                  y: 6,
                  textAnchor: 'middle',
                  style: { fontSize: '18px', fontWeight: 700, fill: '#101014', pointerEvents: 'none' },
                }, '+'),
                ]),
              ]);
            }),
          ]),
        ]),
        h('div', { key: 'zoom', className: 'xsdd-zoom' }, [
          h('button', { key: 'in', type: 'button', title: '+', onClick: () => zoomBy(1.18) }, '+'),
          h('button', { key: 'out', type: 'button', title: '-', onClick: () => zoomBy(0.85) }, '−'),
          h('button', {
            key: 'reset',
            type: 'button',
            title: t('work.relayout'),
            onClick: () => {
              reset();
              setViewportTick((value) => value + 1);
            },
          }, '↻'),
          h('button', {
            key: 'center',
            type: 'button',
            title: 'center',
            onClick: () => {
              sim.current.scale = 1;
              const host = hostRef.current;
              if (host) {
                const box = host.getBoundingClientRect();
                sim.current.pan = { x: box.width / 2, y: box.height / 2 };
              }
              setViewportTick((value) => value + 1);
            },
          }, '◎'),
        ]),
        pendingLink !== null && fromNode && toNode && anchorPoint ? h(RelationPicker, {
          key: 'relpicker',
          fromTitle: fromNode.title,
          toTitle: toNode.title,
          x: anchorPoint.x,
          y: anchorPoint.y,
          t,
          onPick: (relation) => {
            const draft = pendingLink;
            setPendingLink(null);
            onLink(draft.fromId, draft.toId, relation, draft.branchFrom);
          },
          onCancel: () => setPendingLink(null),
        }) : null,
        edgeMenu !== null ? h(EdgeMenu, {
          key: 'edge-menu',
          x: edgeMenu.x,
          y: edgeMenu.y,
          t,
          onDelete: () => {
            const id = edgeMenu.edgeId;
            setEdgeMenu(null);
            onRemoveLink(id);
          },
          onBranch: () => {
            const edgeId = edgeMenu.edgeId;
            setEdgeMenu(null);
            const item = geometry.get(edgeId);
            setArmed({ edgeId });
            if (item) pointerRef.current = { x: item.mid.x, y: item.mid.y };
          },
          onClose: () => setEdgeMenu(null),
        }) : null,
        tagMenu !== null ? h(MiniMenu, {
          key: 'tag-menu',
          x: tagMenu.x,
          y: tagMenu.y,
          title: tagMenu.tag,
          items: [
            {
              key: 'link',
              label: tagAnchor === tagMenu.tag ? t('menu.cancelLink') : t('menu.linkGroup'),
              onClick: () => setTagAnchor(tagAnchor === tagMenu.tag ? null : tagMenu.tag),
            },
            {
              key: 'rename',
              label: t('menu.renameGroup'),
              onClick: () => {
                const name = window.prompt(t('menu.renameGroup.prompt'), tagMenu.tag);
                if (name && typeof onRenameNodeGroup === 'function') onRenameNodeGroup(tagMenu.groupId, name);
              },
            },
            {
              key: 'delete',
              label: t('menu.deleteNodeGroup'),
              danger: true,
              onClick: () => {
                if (typeof onDeleteNodeGroup === 'function') onDeleteNodeGroup(tagMenu.groupId);
              },
            },
            ...tagLinks
              .filter((link) => link.from === tagMenu.tag || link.to === tagMenu.tag)
              .map((link) => ({
                key: `del-${link.id}`,
                label: t('menu.cutGroupLink').replace('{tag}', link.from === tagMenu.tag ? link.to : link.from),
                danger: true,
                onClick: () => saveTagLinks(tagLinks.filter((item) => item.id !== link.id)),
              })),
          ],
          onClose: () => setTagMenu(null),
        }) : null,
        nodeMenu !== null ? h(MiniMenu, {
          key: 'node-menu',
          x: nodeMenu.x,
          y: nodeMenu.y,
          title: t('menu.node'),
          items: [
            {
              key: 'rename',
              label: t('menu.rename'),
              onClick: () => {
                const target = nodeById.get(nodeMenu.id);
                setRenaming({ id: nodeMenu.id, x: nodeMenu.x, y: nodeMenu.y, value: target ? target.title : '' });
              },
            },
            {
              key: 'edit',
              label: t('detail.edit'),
              onClick: () => {
                if (typeof onEditNode !== 'function') return;
                const target = nodeById.get(nodeMenu.id);
                if (target) onEditNode(target);
              },
            },
            {
              key: 'delete',
              label: t('menu.delete'),
              danger: true,
              onClick: () => {
                if (typeof onRemoveNode === 'function') onRemoveNode(nodeMenu.id);
              },
            },
          ],
          onClose: () => setNodeMenu(null),
        }) : null,
        renaming !== null ? h(RenamePopover, {
          key: 'rename',
          x: renaming.x,
          y: renaming.y,
          heading: t('menu.rename'),
          value: renaming.value,
          t,
          onCommit: (text) => {
            const target = renaming;
            setRenaming(null);
            if (text.length > 0 && typeof onRenameNode === 'function') onRenameNode(target.id, text);
          },
          onCancel: () => setRenaming(null),
        }) : null,
        armed !== null ? h('div', { key: 'armed-hint', className: 'xsdd-armed-hint' }, t('edge.hint')) : null,
      ]);
    }

    function OverviewGraph(props) {
      const { groups, allEdges, onEnter, onRenameGroup, onDeleteGroup, t } = props;
      const hostRef = useRef(null);
      const [box, setBox] = useState({ w: 960, h: 640 });
      const [mode, setMode] = useState(() => {
        const raw = readJson('xs-dev-diary:ballmode', 'line');
        return raw === 'goo' || raw === 'nest' ? raw : 'line';
      });
      const [positions, setPositions] = useState(() => {
        const saved = readJson('xs-dev-diary:balls', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const [nestOf, setNestOf] = useState(() => {
        const saved = readJson('xs-dev-diary:ballnest', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const [offsets, setOffsets] = useState(() => {
        const saved = readJson('xs-dev-diary:balloffsets', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const dragRef = useRef(null);
      const ballsRef = useRef(new Map());
      const positionsRef = useRef(positions);
      positionsRef.current = positions;
      const [dropTarget, setDropTarget] = useState(null);
      const [minusTarget, setMinusTarget] = useState(null);
      const [ballMenu, setBallMenu] = useState(null);
      const [ballRename, setBallRename] = useState(null);
      const [zoom, setZoom] = useState(() => {
        const saved = Number(readJson('xs-dev-diary:ballzoom', 1));
        return Number.isFinite(saved) && saved >= 0.45 && saved <= 2 ? saved : 1;
      });
      const zoomRef = useRef(zoom);
      zoomRef.current = zoom;
      const [pan, setPan] = useState(() => {
        const saved = readJson('xs-dev-diary:ballpan', null);
        return saved && typeof saved === 'object' ? saved : { x: 0, y: 0 };
      });
      const panRef = useRef(null);
      const panOffsetRef = useRef(pan);
      panOffsetRef.current = pan;
      const [ballLinks, setBallLinks] = useState(() => {
        const saved = readJson('xs-dev-diary:balllinks', null);
        return Array.isArray(saved) ? saved : [];
      });
      const [linkDrag, setLinkDrag] = useState(null);
      const [linkHover, setLinkHover] = useState(null);
      const [linkPick, setLinkPick] = useState(null);
      const [autoHover, setAutoHover] = useState(null);
      const ballLinkRef = useRef(null);
      const linkHoverRef = useRef(null);

      useEffect(() => { writeJson('xs-dev-diary:balllinks', ballLinks); }, [ballLinks]);

      useEffect(() => {
        const host = hostRef.current;
        if (!host) return undefined;
        const update = () => setBox({ w: host.clientWidth || 960, h: host.clientHeight || 640 });
        update();
        const onWheel = (event) => {
          event.preventDefault();
          const step = event.deltaY < 0 ? 0.08 : -0.08;
          setZoom((value) => Math.max(0.45, Math.min(2, Math.round((value + step) * 100) / 100)));
        };
        host.addEventListener('wheel', onWheel, { passive: false });
        let observer = null;
        if (typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(update);
          observer.observe(host);
        } else {
          window.addEventListener('resize', update);
        }
        return () => {
          host.removeEventListener('wheel', onWheel);
          if (observer) observer.disconnect();
          else window.removeEventListener('resize', update);
        };
      }, []);

      useEffect(() => { writeJson('xs-dev-diary:ballmode', mode); }, [mode]);
      useEffect(() => { writeJson('xs-dev-diary:ballzoom', zoom); }, [zoom]);
      useEffect(() => { writeJson('xs-dev-diary:ballnest', nestOf); }, [nestOf]);
      useEffect(() => { writeJson('xs-dev-diary:balloffsets', offsets); }, [offsets]);

      const parentOf = useCallback((kind) => (mode === 'nest' ? nestOf[kind] : undefined), [mode, nestOf]);

      const isInside = useCallback((child, ancestor) => {
        let current = child;
        let guard = 0;
        while (current && guard < 64) {
          const parent = parentOf(current);
          if (!parent) return false;
          if (parent === ancestor) return true;
          current = parent;
          guard += 1;
        }
        return false;
      }, [parentOf]);

      const balls = useMemo(() => {
        const baseOf = new Map();
        for (const group of groups) {
          baseOf.set(group.kind, 54 + Math.min(50, Math.sqrt(group.count) * 15));
        }
        const childrenOf = new Map();
        const depthOf = new Map();
        if (mode === 'nest') {
          for (const [child, parent] of Object.entries(nestOf)) {
            if (!baseOf.has(child) || !baseOf.has(parent) || child === parent) continue;
            const list = childrenOf.get(parent) ?? [];
            list.push(child);
            childrenOf.set(parent, list);
          }
        }
        const walkDepth = (kind, depth) => {
          if (depthOf.has(kind)) return;
          depthOf.set(kind, depth);
          for (const child of childrenOf.get(kind) ?? []) walkDepth(child, depth + 1);
        };
        for (const kind of baseOf.keys()) {
          const hasParent = mode === 'nest' && Object.prototype.hasOwnProperty.call(nestOf, kind);
          if (!hasParent) walkDepth(kind, 0);
        }
        for (const kind of baseOf.keys()) if (!depthOf.has(kind)) walkDepth(kind, 0);

        const radiusOf = new Map();
        const computeRadius = (kind) => {
          if (radiusOf.has(kind)) return radiusOf.get(kind);
          const depth = depthOf.get(kind) ?? 0;
          const scale = Math.pow(0.78, depth);
          let kidsTotal = 0;
          for (const child of childrenOf.get(kind) ?? []) kidsTotal += computeRadius(child);
          const value = (baseOf.get(kind) ?? 60) * scale + kidsTotal * 0.44;
          radiusOf.set(kind, value);
          return value;
        };
        for (const kind of baseOf.keys()) computeRadius(kind);

        const radius = Math.min(box.w, box.h) * 0.31;
        const centerX = box.w / 2;
        const centerY = box.h / 2;
        const indexOf = new Map(groups.map((group, index) => [group.kind, index]));
        const centerOf = new Map();
        const placeChildren = (kind) => {
          const parent = centerOf.get(kind);
          if (!parent) return;
          const limit = Math.max(0, (radiusOf.get(kind) ?? 60) - (radiusOf.get(kind) ?? 60) * 0.1);
          for (const child of childrenOf.get(kind) ?? []) {
            const childRadius = radiusOf.get(child) ?? 40;
            const bound = Math.max(0, (radiusOf.get(kind) ?? 60) - childRadius - 8) + 90;
            const offset = offsets[child] ?? { dx: 0, dy: 0 };
            const dx = Math.max(-bound, Math.min(bound, Number(offset.dx) || 0));
            const dy = Math.max(-bound, Math.min(bound, Number(offset.dy) || 0));
            centerOf.set(child, { x: parent.x + dx, y: parent.y + dy });
            placeChildren(child);
          }
          void limit;
        };

        const result = [];
        for (const group of groups) {
          const kind = group.kind;
          const depth = depthOf.get(kind) ?? 0;
          let center;
          if (depth === 0) {
            const index = indexOf.get(kind) ?? 0;
            const angle = (index / Math.max(1, groups.length)) * Math.PI * 2 - Math.PI / 2;
            const home = positions[kind] ?? {
              x: centerX + Math.cos(angle) * radius,
              y: centerY + Math.sin(angle) * radius,
            };
            center = { x: home.x, y: home.y };
            centerOf.set(kind, center);
          } else {
            center = centerOf.get(kind) ?? { x: centerX, y: centerY };
          }
          result.push({
            ...group,
            depth,
            r: radiusOf.get(kind) ?? 60,
            x: center.x,
            y: center.y,
            parent: mode === 'nest' ? (nestOf[kind] ?? null) : null,
          });
        }
        for (const kind of baseOf.keys()) {
          if ((depthOf.get(kind) ?? 0) === 0) placeChildren(kind);
        }
        for (const ball of result) {
          const center = centerOf.get(ball.kind);
          if (center) {
            ball.x = center.x;
            ball.y = center.y;
          }
        }
        return result;
      }, [groups, box, positions, nestOf, offsets, mode]);

      ballsRef.current = new Map(balls.map((ball) => [ball.kind, ball]));

      useEffect(() => {
        const onMove = (event) => {
          const drag = ballLinkRef.current;
          if (!drag) return;
          const host = hostRef.current;
          if (!host) return;
          const box = host.getBoundingClientRect();
          const z = zoomRef.current || 1;
          const offset = panOffsetRef.current;
          const x = (event.clientX - box.left) / z - offset.x;
          const y = (event.clientY - box.top) / z - offset.y;
          drag.x = x;
          drag.y = y;
          setLinkDrag({ from: drag.from, x, y });
          let hit = null;
          for (const ball of ballsRef.current.values()) {
            if (ball.kind === drag.from) continue;
            if (Math.hypot(ball.x - x, ball.y - y) < ball.r) { hit = ball.kind; break; }
          }
          linkHoverRef.current = hit;
          setLinkHover(hit);
        };
        const onUp = (event) => {
          const drag = ballLinkRef.current;
          ballLinkRef.current = null;
          const hit = linkHoverRef.current;
          linkHoverRef.current = null;
          setLinkDrag(null);
          setLinkHover(null);
          if (!drag || !hit) return;
          setLinkPick({ from: drag.from, to: hit, x: event.clientX, y: event.clientY });
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, []);

      useEffect(() => {
        const onMove = (event) => {
          if (panRef.current) {
            const panDrag = panRef.current;
            const z = zoomRef.current || 1;
            setPan({
              x: panDrag.base.x + (event.clientX - panDrag.startX) / z,
              y: panDrag.base.y + (event.clientY - panDrag.startY) / z,
            });
            return;
          }
          const drag = dragRef.current;
          if (!drag) return;
          const z = zoomRef.current || 1;
          const dx = (event.clientX - drag.startX) / z;
          const dy = (event.clientY - drag.startY) / z;
          if (!drag.moved && Math.abs(dx) * z + Math.abs(dy) * z < 5) return;
          drag.moved = true;
          if (drag.parent) {
            const container = ballsRef.current.get(drag.parent);
            const child = ballsRef.current.get(drag.kind);
            if (!container || !child) return;
            const bound = Math.max(0, container.r - child.r - 8) + 90;
            const nx = Math.max(-bound, Math.min(bound, drag.baseOffset.dx + dx));
            const ny = Math.max(-bound, Math.min(bound, drag.baseOffset.dy + dy));
            setOffsets((prev) => ({ ...prev, [drag.kind]: { dx: nx, dy: ny } }));
            return;
          }
          setPositions((prev) => ({ ...prev, [drag.kind]: { x: drag.base.x + dx, y: drag.base.y + dy } }));
        };

        const onUp = () => {
          if (panRef.current) {
            panRef.current = null;
            setPan((value) => {
              writeJson('xs-dev-diary:ballpan', value);
              return value;
            });
            return;
          }
          const drag = dragRef.current;
          dragRef.current = null;
          setDropTarget(null);
          if (!drag) return;
          if (!drag.moved) {
            onEnter(drag.kind);
            return;
          }
          writeJson('xs-dev-diary:balls', positionsRef.current);
          if (drag.mode === 'nest') {
            const ball = ballsRef.current.get(drag.kind);
            if (!ball) return;
            let target = null;
            for (const candidate of ballsRef.current.values()) {
              if (candidate.kind === drag.kind) continue;
              if (isInside(candidate.kind, drag.kind)) continue;
              if (candidate.r <= ball.r) continue;
              const distance = Math.hypot(candidate.x - ball.x, candidate.y - ball.y);
              if (distance < candidate.r * 0.92) {
                if (!target || candidate.r < target.r) target = candidate;
              }
            }
            const tolerance = target ? Math.min(38, target.r * 0.45) : 0;
            const onPlus = Boolean(target) && Math.hypot(ball.x - target.x, ball.y - target.y) < tolerance;
            if (drag.parent) {
              const container = ballsRef.current.get(drag.parent);
              const stillInside = container && Math.hypot(ball.x - container.x, ball.y - container.y) < container.r * 0.95;
              if (!stillInside) {
                setNestOf((prev) => {
                  const next = { ...prev };
                  delete next[drag.kind];
                  return next;
                });
                setPositions((prev) => ({ ...prev, [drag.kind]: { x: ball.x, y: ball.y } }));
              } else if (onPlus && target && target.kind !== drag.parent) {
                setNestOf((prev) => ({ ...prev, [drag.kind]: target.kind }));
                setOffsets((prev) => ({
                  ...prev,
                  [drag.kind]: { dx: ball.x - target.x, dy: ball.y - target.y },
                }));
              }
              return;
            }
            if (onPlus) {
              setNestOf((prev) => ({ ...prev, [drag.kind]: target.kind }));
              setOffsets((prev) => ({
                ...prev,
                [drag.kind]: { dx: ball.x - target.x, dy: ball.y - target.y },
              }));
            }
            // 没有压上加号就原地停住，不再回弹
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, [onEnter, isInside]);

      useEffect(() => {
        const drag = dragRef.current;
        if (!drag || drag.mode !== 'nest') {
          setDropTarget(null);
          setMinusTarget(null);
          return;
        }
        const ball = ballsRef.current.get(drag.kind);
        if (!ball) return;
        let target = null;
        for (const candidate of ballsRef.current.values()) {
          if (candidate.kind === drag.kind) continue;
          if (isInside(candidate.kind, drag.kind)) continue;
          if (candidate.r <= ball.r) continue;
          if (drag.parent && candidate.kind === drag.parent) continue;
          const distance = Math.hypot(candidate.x - ball.x, candidate.y - ball.y);
          if (distance < candidate.r * 0.92) {
            if (!target || candidate.r < target.r) target = candidate;
          }
        }
        setDropTarget(target ? target.kind : null);
        if (drag.parent) {
          const container = ballsRef.current.get(drag.parent);
          const outside = container && Math.hypot(ball.x - container.x, ball.y - container.y) > container.r * 0.95;
          setMinusTarget(outside ? drag.parent : null);
        } else {
          setMinusTarget(null);
        }
      }, [balls, isInside]);

      const pairs = useMemo(() => {
        const kindOf = new Map();
        for (const group of groups) {
          for (const node of group.nodes) kindOf.set(node.id, group.kind);
        }
        const counts = new Map();
        for (const edge of allEdges ?? []) {
          const a = kindOf.get(edge.from);
          const b = kindOf.get(edge.to);
          if (!a || !b || a === b) continue;
          const key = a < b ? `${a}|${b}` : `${b}|${a}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
        return Array.from(counts.entries()).map(([key, count]) => {
          const [a, b] = key.split('|');
          return { a, b, count };
        });
      }, [groups, allEdges]);

      const byKind = useMemo(() => new Map(balls.map((ball) => [ball.kind, ball])), [balls]);
      const mergedPairs = useMemo(() => {
        if (mode !== 'goo') return [];
        const list = [];
        for (let i = 0; i < balls.length; i += 1) {
          for (let j = i + 1; j < balls.length; j += 1) {
            const a = balls[i];
            const b = balls[j];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance < (a.r + b.r) / 2) {
              list.push({
                key: `${a.kind}|${b.kind}`,
                x: (a.x + b.x) / 2,
                y: (a.y + b.y) / 2,
                total: a.count + b.count,
              });
            }
          }
        }
        return list;
      }, [balls, mode]);

      const ordered = balls.slice().sort((a, b) => (a.depth - b.depth) || (b.r - a.r));
      const total = groups.reduce((sum, group) => sum + group.count, 0);

      return h('div', { className: 'xsdd-ballwrap' }, [
        h('div', { key: 'modes', className: 'xsdd-ballmodes' }, [
          h('button', {
            key: 'goo',
            type: 'button',
            'data-on': mode === 'goo' ? 'true' : 'false',
            title: t('ball.mode.goo.hint'),
            onClick: () => setMode('goo'),
          }, t('ball.mode.goo')),
          h('button', {
            key: 'line',
            type: 'button',
            'data-on': mode === 'line' ? 'true' : 'false',
            title: t('ball.mode.line.hint'),
            onClick: () => setMode('line'),
          }, t('ball.mode.line')),
          h('button', {
            key: 'nest',
            type: 'button',
            'data-on': mode === 'nest' ? 'true' : 'false',
            title: t('ball.mode.nest.hint'),
            onClick: () => setMode('nest'),
          }, t('ball.mode.nest')),
          h('button', {
            key: 'zoom',
            type: 'button',
            className: 'xsdd-ballzoom',
            title: t('zoom.reset'),
            onClick: () => setZoom(1),
          }, `${Math.round(zoom * 100)}%`),
        ]),
        h('div', {
          key: 'canvas',
          className: 'xsdd-canvas',
          ref: hostRef,
          style: { zoom },
        }, [
        h('svg', {
          key: 'svg',
          className: 'xsdd-svg',
          style: { cursor: 'grab', transform: `translate(${pan.x}px, ${pan.y}px)` },
          onPointerDown: (event) => {
            if (event.button !== 0) return;
            panRef.current = { startX: event.clientX, startY: event.clientY, base: pan };
          },
        }, [
          h('defs', { key: 'defs' }, h('filter', { id: 'xsdd-goo-filter', x: '-40%', y: '-40%', width: '180%', height: '180%' }, [
            h('feGaussianBlur', { key: 'blur', in: 'SourceGraphic', stdDeviation: 14, result: 'blur' }),
            h('feColorMatrix', {
              key: 'matrix',
              in: 'blur',
              mode: 'matrix',
              values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10',
              result: 'goo',
            }),
            h('feBlend', { key: 'blend', in: 'SourceGraphic', in2: 'goo' }),
          ])),
          h('g', { key: 'hub', transform: `translate(${box.w / 2}, ${box.h / 2})` }, [
            h('circle', { key: 'ring', r: Math.min(box.w, box.h) * 0.36, className: 'xsdd-rings' }),
            h('text', {
              key: 'label',
              textAnchor: 'middle',
              y: -10,
              style: { fontSize: '10px', letterSpacing: '.24em', fill: 'var(--dsw-alias-label-secondary)' },
            }, String(t('scope.root')).toUpperCase()),
            h('text', {
              key: 'count',
              textAnchor: 'middle',
              y: 20,
              style: { fontSize: '28px', fontWeight: 800, fill: 'var(--dsw-alias-label-primary)' },
            }, String(total)),
          ]),
          mode === 'line'
            ? h('g', { key: 'links' }, pairs.map((pair) => {
              const a = byKind.get(pair.a);
              const b = byKind.get(pair.b);
              if (!a || !b) return null;
              const key = `auto-${pair.a}-${pair.b}`;
              const hovered = autoHover === key;
              const linePath = `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
              return h('g', { key }, [
                h('path', {
                  key: 'l',
                  d: linePath,
                  stroke: hovered ? '#FFD400' : 'var(--dsw-alias-label-primary)',
                  strokeWidth: 1.2 + pair.count * 0.7,
                  strokeDasharray: '7 7',
                  opacity: hovered ? 0.98 : 0.45,
                  fill: 'none',
                }),
                h('path', {
                  key: 'hit',
                  d: linePath,
                  stroke: 'transparent',
                  strokeWidth: 18,
                  fill: 'none',
                  style: { pointerEvents: 'stroke', cursor: 'pointer' },
                  onPointerEnter: () => setAutoHover(key),
                  onPointerLeave: () => setAutoHover((current) => (current === key ? null : current)),
                  onClick: (event) => {
                    event.stopPropagation();
                    setBallMenu({ pair: { a: pair.a, b: pair.b, count: pair.count }, x: event.clientX, y: event.clientY });
                  },
                }),
                h('g', {
                  key: 'tag',
                  transform: `translate(${(a.x + b.x) / 2}, ${(a.y + b.y) / 2})`,
                  style: { cursor: 'pointer' },
                  onClick: (event) => {
                    event.stopPropagation();
                    setBallMenu({ pair: { a: pair.a, b: pair.b, count: pair.count }, x: event.clientX, y: event.clientY });
                  },
                }, [
                  h('circle', {
                    key: 'dot',
                    r: 9,
                    fill: 'var(--dsw-alias-bg-layer-1)',
                    stroke: hovered ? '#FFD400' : 'var(--dsw-alias-label-primary)',
                    strokeWidth: 1.4,
                    opacity: 0.92,
                  }),
                  h('text', {
                    key: 'n',
                    y: 3.5,
                    textAnchor: 'middle',
                    style: { fontSize: '9.5px', fontWeight: 700, fill: 'var(--dsw-alias-label-primary)' },
                  }, String(pair.count)),
                ]),
              ]);
            }))
            : null,
          mode === 'line' ? h('g', { key: 'ball-links' }, ballLinks.map((link) => {
            const a = byKind.get(link.from);
            const b = byKind.get(link.to);
            if (!a || !b) return null;
            return h('g', { key: link.id }, [
              h('path', {
                key: 'line',
                d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`,
                stroke: '#FFD400',
                strokeWidth: 3.2,
                opacity: 0.92,
                fill: 'none',
              }),
              h('g', {
                key: 'tag',
                transform: `translate(${(a.x + b.x) / 2}, ${(a.y + b.y) / 2})`,
                style: { cursor: 'pointer' },
                onClick: (event) => {
                  event.stopPropagation();
                  setBallMenu({ linkId: link.id, x: event.clientX, y: event.clientY });
                },
              }, [
                h('rect', { key: 'bg', x: -36, y: -11, width: 72, height: 22, rx: 11, fill: '#FFD400', stroke: '#101014', strokeWidth: 1.6 }),
                h('text', {
                  key: 'txt',
                  textAnchor: 'middle',
                  y: 4,
                  style: { fontSize: '9.5px', fontWeight: 800, fill: '#101014' },
                }, t(`rel.${link.relation}`)),
              ]),
            ]);
          })) : null,
          linkDrag !== null ? (() => {
            const from = byKind.get(linkDrag.from);
            if (!from) return null;
            return h('path', {
              key: 'link-preview',
              d: `M ${from.x} ${from.y} L ${linkDrag.x} ${linkDrag.y}`,
              fill: 'none',
              stroke: '#FFD400',
              strokeWidth: 2.6,
              strokeDasharray: '7 6',
              opacity: 0.95,
            });
          })() : null,
          mode === 'goo' ? h('g', {
            key: 'shapes',
            filter: 'url(#xsdd-goo-filter)',
          }, ordered.map((ball) => h('circle', {
            key: `goo-${ball.kind}`,
            cx: ball.x,
            cy: ball.y,
            r: ball.r,
            fill: ball.color,
            opacity: 0.95,
          }))) : null,
          h('g', { key: 'balls' }, ordered.map((ball) => {
            const hosting = mode === 'nest' && balls.some((other) => other.parent === ball.kind);
            const font = Math.max(8, Math.min(12.5, ball.r / 7));
            return h('g', {
              key: ball.kind,
              className: 'xsdd-ball',
              transform: `translate(${ball.x},${ball.y})`,
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                setBallMenu({ key: ball.kind, label: ball.label, x: event.clientX, y: event.clientY });
              },
              onPointerDown: (event) => {
                event.stopPropagation();
                if (event.button !== 0) return;
                try {
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                } catch {
                  /* capture is an optimisation */
                }
                dragRef.current = {
                  kind: ball.kind,
                  mode,
                  parent: ball.parent ?? null,
                  startX: event.clientX,
                  startY: event.clientY,
                  base: { x: ball.x, y: ball.y },
                  baseOffset: offsets[ball.kind] ?? { dx: 0, dy: 0 },
                  moved: false,
                };
              },
            }, [
              h('circle', {
                key: 'hit',
                r: ball.r,
                fill: 'transparent',
                style: { pointerEvents: 'all' },
              }),
              mode === 'goo' ? null : h('circle', {
                key: 'glow',
                className: 'xsdd-ball-shape',
                r: ball.r + 9,
                fill: ball.color,
                opacity: linkHover === ball.kind ? 0.44 : (hosting ? 0.24 : 0.13),
              }),
              mode === 'goo' ? h('circle', {
                key: 'halo',
                r: ball.r + 2,
                fill: 'none',
                stroke: 'var(--dsw-alias-label-primary)',
                strokeWidth: 2,
                opacity: 0.5,
              }) : h('circle', {
                key: 'body',
                className: 'xsdd-ball-shape',
                r: ball.r,
                fill: ball.color,
                opacity: hosting ? 0.5 : 0.92,
                stroke: (dropTarget === ball.kind || linkHover === ball.kind) ? '#FFD400' : 'var(--dsw-alias-label-primary)',
                strokeWidth: (dropTarget === ball.kind || linkHover === ball.kind) ? 4.5 : (hosting ? 3.2 : 2.4),
              }),
              h('circle', {
                key: 'inner',
                className: 'xsdd-ball-shape',
                r: Math.max(10, ball.r - 9),
                fill: 'none',
                stroke: 'rgba(16,16,20,.32)',
                strokeWidth: 1.4,
                strokeDasharray: '5 7',
              }),
              h('text', {
                key: 'name',
                textAnchor: 'middle',
                y: -1,
                style: { fontSize: `${font}px`, fontWeight: 800, fill: '#101014', pointerEvents: 'none' },
              }, String(ball.label).length > 8 ? `${String(ball.label).slice(0, 7)}…` : String(ball.label)),
              h('text', {
                key: 'count',
                textAnchor: 'middle',
                y: font + 4,
                style: { fontSize: `${Math.max(7, font - 2)}px`, fontWeight: 700, fill: 'rgba(16,16,20,.68)', pointerEvents: 'none' },
              }, String(ball.count)),
              mode === 'line' ? h('g', {
                key: 'handle',
                className: 'xsdd-ball-handle',
                onPointerDown: (event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  if (event.button !== 0) return;
                  ballLinkRef.current = { from: ball.kind, x: ball.x, y: ball.y };
                  setLinkDrag({ from: ball.kind, x: ball.x, y: ball.y });
                },
              }, [
                h('circle', {
                  key: 'c',
                  cx: ball.r + 15,
                  cy: 0,
                  r: 13,
                  fill: ball.color,
                  stroke: 'var(--xsdd-ink)',
                  strokeWidth: 2.2,
                }),
                h('text', {
                  key: 't',
                  x: ball.r + 15,
                  y: 5.5,
                  textAnchor: 'middle',
                  style: { fontSize: '17px', fontWeight: 800, fill: '#101014' },
                }, '+'),
              ]) : null,
            ]);
          })),
          (() => {
            const drop = dropTarget ? ballsRef.current.get(dropTarget) : null;
            if (!drop) return null;
            return h('g', {
              key: 'drop-plus',
              transform: `translate(${drop.x}, ${drop.y})`,
              style: { pointerEvents: 'none' },
            }, h('g', { className: 'xsdd-drop-pop' }, h('g', { className: 'xsdd-drop-breathe' }, [
              h('circle', { key: 'ring', r: 28, fill: 'none', stroke: '#FFD400', strokeWidth: 2, opacity: 0.7, strokeDasharray: '5 6' }),
              h('circle', { key: 'bg', r: 21, fill: '#FFD400', stroke: '#101014', strokeWidth: 2.6, opacity: 0.97 }),
              h('text', {
                key: 'plus',
                textAnchor: 'middle',
                y: 8,
                style: { fontSize: '24px', fontWeight: 800, fill: '#101014' },
              }, '+'),
            ])));
          })(),
          (() => {
            const minus = minusTarget ? ballsRef.current.get(minusTarget) : null;
            if (!minus) return null;
            return h('g', {
              key: 'drop-minus',
              transform: `translate(${minus.x}, ${minus.y})`,
              style: { pointerEvents: 'none' },
            }, h('g', { className: 'xsdd-drop-pop' }, h('g', { className: 'xsdd-drop-breathe' }, [
              h('circle', { key: 'ring', r: 28, fill: 'none', stroke: '#FF4D6D', strokeWidth: 2, opacity: 0.75, strokeDasharray: '5 6' }),
              h('circle', { key: 'bg', r: 21, fill: '#FF4D6D', stroke: '#101014', strokeWidth: 2.6, opacity: 0.97 }),
              h('text', {
                key: 'minus',
                textAnchor: 'middle',
                y: 8,
                style: { fontSize: '26px', fontWeight: 800, fill: '#101014' },
              }, '−'),
            ])));
          })(),
          mergedPairs.length > 0 ? h('g', { key: 'merged' }, mergedPairs.map((pair) => h('g', {
            key: `merged-${pair.key}`,
            transform: `translate(${pair.x}, ${pair.y})`,
          }, [
            h('rect', { key: 'bg', x: -38, y: -11, width: 76, height: 22, rx: 11, fill: '#101014', opacity: 0.86 }),
            h('text', {
              key: 'txt',
              textAnchor: 'middle',
              y: 4,
              style: { fontSize: '10px', fontWeight: 800, fill: '#FFD400', letterSpacing: '.06em' },
            }, `∪ ${pair.total}`),
          ]))) : null,
        ]),
        h('div', { key: 'hint', className: 'xsdd-ball-hint' }, t(`ball.mode.${mode}.hint`)),
        ballMenu !== null ? h(MiniMenu, {
          key: 'ball-menu',
          x: ballMenu.x,
          y: ballMenu.y,
          title: ballMenu.linkId ? t('edge.menu') : (ballMenu.pair ? t('menu.autoLink') : t('menu.ball')),
          items: ballMenu.linkId
            ? [{
              key: 'unlink',
              label: t('edge.delete'),
              danger: true,
              onClick: () => {
                const id = ballMenu.linkId;
                setBallLinks((prev) => prev.filter((item) => item.id !== id));
              },
            }]
            : ballMenu.pair
              ? [{
                key: 'solidify',
                label: t('menu.solidify'),
                onClick: () => setLinkPick({
                  from: ballMenu.pair.a,
                  to: ballMenu.pair.b,
                  x: ballMenu.x,
                  y: ballMenu.y,
                }),
              }]
              : [
                {
                key: 'rename',
                label: t('menu.rename'),
                onClick: () => setBallRename({ key: ballMenu.key, x: ballMenu.x, y: ballMenu.y, value: ballMenu.label }),
              },
              {
                key: 'enter',
                label: t('menu.enter'),
                onClick: () => onEnter(ballMenu.key),
              },
              {
                key: 'delgroup',
                label: t('menu.deleteGroup'),
                danger: true,
                onClick: () => {
                  if (typeof onDeleteGroup !== 'function') return;
                  const group = groups.find((item) => item.kind === ballMenu.key);
                  if (group) onDeleteGroup(group);
                },
              },
            ],
          onClose: () => setBallMenu(null),
        }) : null,
        ballRename !== null ? h(RenamePopover, {
          key: 'ball-rename',
          x: ballRename.x,
          y: ballRename.y,
          heading: t('menu.rename'),
          value: ballRename.value,
          t,
          onCommit: (text) => {
            const target = ballRename;
            setBallRename(null);
            if (text.length > 0 && typeof onRenameGroup === 'function') onRenameGroup(target.key, text);
          },
          onCancel: () => setBallRename(null),
        }) : null,
        linkPick !== null ? h(RelationPicker, {
          key: 'ball-link-pick',
          fromTitle: (byKind.get(linkPick.from) || {}).label || '',
          toTitle: (byKind.get(linkPick.to) || {}).label || '',
          x: linkPick.x,
          y: linkPick.y,
          t,
          onPick: (relation) => {
            const pick = linkPick;
            setLinkPick(null);
            setBallLinks((prev) => [...prev, {
              id: `bl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`,
              from: pick.from,
              to: pick.to,
              relation,
            }]);
          },
          onCancel: () => setLinkPick(null),
        }) : null,
        ]),
      ]);
    }

    function GraphView(props) {
      const { scope, groups, allEdges, onEnter, t } = props;
      if (scope === null && groups.length > 1) {
        return h(OverviewGraph, { groups, allEdges, onEnter, onRenameGroup: props.onRenameGroup, onDeleteGroup: props.onDeleteGroup, t });
      }
      return h(NodeGraph, props);
    }

    function ForestTree(props) {
      const { group, t, onEnter } = props;
      const count = Math.max(1, group.count);
      const scale = 0.86 + Math.min(0.22, Math.log2(count) * 0.055);
      const W = 280;
      const H = 380;
      const trunkX = W / 2;
      const trunkTop = 208;
      const leafW = 88;
      const leafH = 26;
      const maxLeaves = 8;
      const shown = group.nodes.slice(0, Math.min(maxLeaves, count));
      const extra = group.count - shown.length;

      const leaves = shown.map((node, index) => {
        const ratio = shown.length === 1 ? 0.5 : index / (shown.length - 1);
        const spread = 0.62 + Math.min(0.16, shown.length * 0.02);
        const angle = -Math.PI * (0.5 + spread / 2) + ratio * Math.PI * spread;
        const radius = 118;
        return {
          node,
          x: trunkX + Math.cos(angle) * radius,
          y: trunkTop + Math.sin(angle) * radius * 0.82,
        };
      });

      const branches = leaves.map((leaf, index) => h('path', {
        key: `b-${index}`,
        d: `M ${trunkX} ${trunkTop} Q ${trunkX + (leaf.x - trunkX) * 0.25} ${trunkTop - 46} ${leaf.x} ${leaf.y}`,
        fill: 'none',
        stroke: '#4a3626',
        strokeWidth: 5 - index * 0.3,
        strokeLinecap: 'round',
        opacity: 0.95,
      }));

      return h('svg', {
        viewBox: `0 0 ${W} ${H}`,
        width: `${Math.round(280 * scale)}`,
        height: `${Math.round(380 * scale)}`,
        style: { display: 'block', overflow: 'visible', maxWidth: '100%' },
        'aria-hidden': 'true',
      }, [
        h('ellipse', {
          key: 'ground',
          cx: trunkX,
          cy: H - 26,
          rx: 86,
          ry: 12,
          fill: group.color,
          opacity: 0.16,
        }),
        ...branches,
        h('path', {
          key: 'trunk',
          d: `M ${trunkX} ${H - 46} C ${trunkX - 6} ${H - 90} ${trunkX + 6} ${trunkTop + 30} ${trunkX} ${trunkTop}`,
          fill: 'none',
          stroke: '#4a3626',
          strokeWidth: 16,
          strokeLinecap: 'round',
        }),
        h('path', {
          key: 'trunk-shine',
          d: `M ${trunkX - 4} ${H - 60} C ${trunkX - 9} ${H - 100} ${trunkX + 1} ${trunkTop + 40} ${trunkX - 3} ${trunkTop + 8}`,
          fill: 'none',
          stroke: 'rgba(255,255,255,.18)',
          strokeWidth: 4,
          strokeLinecap: 'round',
        }),
        h('rect', {
          key: 'stump',
          x: trunkX - 34,
          y: H - 74,
          width: 68,
          height: 54,
          rx: 16,
          fill: group.color,
          stroke: 'var(--xsdd-ink)',
          strokeWidth: 2.6,
        }),
        h('text', {
          key: 'stump-label',
          x: trunkX,
          y: H - 44,
          textAnchor: 'middle',
          style: { fontSize: '15px', fontWeight: 800, fill: '#101014', pointerEvents: 'none' },
        }, String(group.count)),
        leaves.map((leaf, index) => h('g', {
          key: `leaf-${index}`,
          transform: `translate(${leaf.x}, ${leaf.y})`,
          style: { cursor: 'pointer' },
        }, [
          h('rect', {
            key: 'bg',
            x: -leafW / 2,
            y: -leafH / 2,
            width: leafW,
            height: leafH,
            rx: 13,
            fill: group.color,
            opacity: 0.94,
            stroke: 'var(--xsdd-ink)',
            strokeWidth: 1.8,
          }),
          h('text', {
            key: 'txt',
            y: 3.5,
            textAnchor: 'middle',
            style: { fontSize: '9.5px', fontWeight: 700, fill: '#101014', pointerEvents: 'none' },
          }, String(leaf.node.title).length > 7 ? `${String(leaf.node.title).slice(0, 6)}…` : String(leaf.node.title)),
        ])),
        extra > 0 ? h('g', {
          key: 'extra',
          transform: `translate(${trunkX}, ${trunkTop - 74})`,
        }, [
          h('circle', {
            key: 'c',
            r: 15,
            fill: 'var(--dsw-alias-bg-layer-1)',
            stroke: group.color,
            strokeWidth: 2,
          }),
          h('text', {
            key: 't',
            y: 4,
            textAnchor: 'middle',
            style: { fontSize: '9.5px', fontWeight: 800, fill: 'var(--dsw-alias-label-primary)' },
          }, `+${extra}`),
        ]) : null,
      ]);
    }

    function ForestView(props) {
      const { groups, t, onEnter, onDeleteGroup } = props;
      const hostRef = useRef(null);
      const [treeMenu, setTreeMenu] = useState(null);
      const [box, setBox] = useState({ w: 1000, h: 700 });
      const [positions, setPositions] = useState(() => {
        const saved = readJson('xs-dev-diary:forest', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const dragRef = useRef(null);
      const panRef = useRef(null);
      const [pan, setPan] = useState(() => {
        const saved = readJson('xs-dev-diary:forestpan', null);
        if (saved && typeof saved === 'object') {
          return { x: Number(saved.x) || 0, y: Number(saved.y) || 0 };
        }
        return { x: 0, y: 0 };
      });
      const [panning, setPanning] = useState(false);
      const positionsRef = useRef(positions);
      positionsRef.current = positions;

      useEffect(() => {
        const host = hostRef.current;
        if (!host) return undefined;
        const update = () => setBox({ w: host.clientWidth || 1000, h: host.clientHeight || 700 });
        update();
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(update);
          observer.observe(host);
          return () => observer.disconnect();
        }
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
      }, []);

      useEffect(() => {
        const onMove = (event) => {
          const panDrag = panRef.current;
          if (panDrag) {
            setPan({
              x: Math.max(-2000, Math.min(2000, panDrag.base.x + (event.clientX - panDrag.startX))),
              y: Math.max(-2000, Math.min(2000, panDrag.base.y + (event.clientY - panDrag.startY))),
            });
            return;
          }
          const drag = dragRef.current;
          if (!drag) return;
          const dx = event.clientX - drag.startX;
          const dy = event.clientY - drag.startY;
          if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
          drag.moved = true;
          setPositions((prev) => ({
            ...prev,
            [drag.kind]: { x: Math.max(0, drag.base.x + dx), y: Math.max(0, drag.base.y + dy) },
          }));
        };
        const onUp = () => {
          if (panRef.current) {
            panRef.current = null;
            setPanning(false);
            setPan((value) => {
              writeJson('xs-dev-diary:forestpan', value);
              return value;
            });
            return;
          }
          const drag = dragRef.current;
          dragRef.current = null;
          if (!drag) return;
          if (drag.moved) {
            writeJson('xs-dev-diary:forest', positionsRef.current);
          } else {
            onEnter(drag.kind);
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, [onEnter]);

      const items = useMemo(() => {
        const cellW = 310;
        const cellH = 440;
        const perRow = Math.max(1, Math.floor((box.w - 24) / cellW));
        return groups.map((group, index) => {
          const col = index % perRow;
          const row = Math.floor(index / perRow);
          const home = positions[group.kind] ?? { x: col * cellW + 12, y: row * cellH + 8 };
          return { group, x: home.x, y: home.y };
        });
      }, [groups, box, positions]);

      const contentHeight = items.reduce((max, item) => Math.max(max, item.y), 0) + 440;

      return h('div', {
        className: 'xsdd-forest',
        ref: hostRef,
        style: { height: '100%' },
        'data-panning': panning ? 'true' : 'false',
        onPointerDown: (event) => {
          if (event.button !== 0) return;
          panRef.current = {
            startX: event.clientX,
            startY: event.clientY,
            base: pan,
          };
          setPanning(true);
        },
      }, [
        ...items.map(({ group, x, y }) => h('button', {
          key: group.kind,
          type: 'button',
          className: 'xsdd-plant',
          style: { left: `${x - pan.x}px`, top: `${y - pan.y}px` },
          'data-dragging': dragRef.current && dragRef.current.kind === group.kind && dragRef.current.moved ? 'true' : 'false',
          onPointerDown: (event) => {
            event.stopPropagation();
            if (event.button !== 0) return;
            dragRef.current = {
              kind: group.kind,
              startX: event.clientX,
              startY: event.clientY,
              base: { x, y },
              moved: false,
            };
          },
          onContextMenu: (event) => {
            event.preventDefault();
            event.stopPropagation();
            setTreeMenu({ kind: group.kind, x: event.clientX, y: event.clientY });
          },
        }, [
          h(ForestTree, { key: 'tree', group, t }),
          h('span', { key: 'label', className: 'xsdd-plant-label' }, group.label),
        ])),
        treeMenu !== null ? h(MiniMenu, {
          key: 'tree-menu',
          x: treeMenu.x,
          y: treeMenu.y,
          title: t('menu.ball'),
          items: [
            {
              key: 'enter',
              label: t('menu.enter'),
              onClick: () => onEnter(treeMenu.kind),
            },
            {
              key: 'delgroup',
              label: t('menu.deleteGroup'),
              danger: true,
              onClick: () => {
                if (typeof onDeleteGroup !== 'function') return;
                const group = groups.find((item) => item.kind === treeMenu.kind);
                if (group) onDeleteGroup(group);
              },
            },
          ],
          onClose: () => setTreeMenu(null),
        }) : null,
      ]);
    }

    function TreeView(props) {
      const { nodes, edges, selectedId, onSelect, t, scope, groups, onEnter } = props;
      const [collapsed, setCollapsed] = useState(() => new Set());
      const byId = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes]);
      const children = useMemo(() => {
        const map = new Map();
        for (const edge of edges) {
          if (edge.relation !== 'contains') continue;
          if (!byId.has(edge.from) || !byId.has(edge.to)) continue;
          const list = map.get(edge.from) ?? [];
          list.push(edge.to);
          map.set(edge.from, list);
        }
        return map;
      }, [edges, byId]);
      const roots = useMemo(() => {
        const childIds = new Set();
        for (const list of children.values()) for (const id of list) childIds.add(id);
        const top = nodes.filter((node) => !childIds.has(node.id));
        return top.length > 0 ? top : nodes;
      }, [children, nodes]);

      const toggle = (id) => {
        setCollapsed((previous) => {
          const next = new Set(previous);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
      };

      const renderNode = (node, depth) => {
        const kids = children.get(node.id) ?? [];
        const isCollapsed = collapsed.has(node.id);
        return h('div', { key: node.id, className: 'xsdd-tree-row' }, [
          h('div', { key: 'rail', className: 'xsdd-tree-rail', style: { marginLeft: `${depth * 22}px`, '--rail': kindColor(node.kind) } }),
          h('div', { key: 'stack', style: { flex: 1, minWidth: 0 } }, [
            h('div', {
              key: 'card',
              className: 'xsdd-tree-card',
              'data-active': node.id === selectedId ? 'true' : 'false',
              onClick: () => onSelect(node.id),
            }, [
              h('div', { key: 'head', className: 'xsdd-tree-head' }, [
                kids.length > 0 ? h('button', {
                  key: 'fold',
                  type: 'button',
                  className: 'xsdd-btn',
                  style: { padding: '1px 7px', fontSize: '11px', minWidth: '22px' },
                  onClick: (event) => { event.stopPropagation(); toggle(node.id); },
                }, isCollapsed ? `＋${kids.length}` : '－') : null,
                h(KindChip, { key: 'chip', kind: node.kind, t }),
                h('span', { key: 'title', className: 'xsdd-tree-title' }, node.title),
              ]),
              node.body ? h('div', { key: 'body', className: 'xsdd-tree-body' }, node.body) : null,
              h('div', { key: 'meta', className: 'xsdd-tree-meta' }, [
                h('span', { key: 'time' }, relativeTime(node.createdAt, t)),
                node.tools.length > 0 ? h('span', { key: 'tools' }, node.tools.join(' · ')) : null,
                h('span', { key: 'id' }, node.id),
              ]),
            ]),
            isCollapsed ? null : kids.map((id) => (byId.has(id) ? renderNode(byId.get(id), depth + 1) : null)),
          ]),
        ]);
      };

      if (scope === null && groups.length > 1) {
        return h(ForestView, { groups, t, onEnter, onDeleteGroup: props.onDeleteGroup });
      }
      return h('div', { className: 'xsdd-tree' }, roots.map((node) => renderNode(node, 0)));
    }

    function GroupGrid(props) {
      const { groups, t, onEnter, onRemoveLink, onDeleteGroup, variant, edges } = props;
      const mode = variant === 'axis' ? 'axis' : 'grid';
      const hostRef = useRef(null);
      const [lineMenu, setLineMenu] = useState(null);
      const [box, setBox] = useState({ w: 1200, h: 620 });
      const [positions, setPositions] = useState(() => {
        const saved = readJson('xs-dev-diary:stations', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const dragRef = useRef(null);
      const positionsRef = useRef(positions);
      positionsRef.current = positions;

      useEffect(() => {
        if (mode === 'grid') return undefined;
        const host = hostRef.current;
        if (!host) return undefined;
        const update = () => setBox({ w: host.clientWidth || 1200, h: host.clientHeight || 620 });
        update();
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(update);
          observer.observe(host);
          return () => observer.disconnect();
        }
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
      }, [mode]);

      useEffect(() => {
        if (mode === 'grid') return undefined;
        const onMove = (event) => {
          const drag = dragRef.current;
          if (!drag) return;
          const dx = event.clientX - drag.startX;
          const dy = event.clientY - drag.startY;
          if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
          drag.moved = true;
          setPositions((prev) => ({
            ...prev,
            [drag.kind]: {
              x: Math.max(0, drag.base.x + dx),
              y: Math.max(0, drag.base.y + dy),
            },
          }));
        };
        const onUp = () => {
          const drag = dragRef.current;
          dragRef.current = null;
          if (!drag) return;
          if (drag.moved) {
            writeJson('xs-dev-diary:stations', positionsRef.current);
          } else {
            onEnter(drag.kind);
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, [mode, onEnter]);

      const cardBody = (group) => [
        h('span', { key: 'top', className: 'xsdd-group-top' }, [
          h('span', { key: 'ball', className: 'xsdd-group-ball', style: { background: group.color } }),
          h('span', { key: 'chip', className: 'xsdd-group-name' }, group.label),
          h('span', { key: 'n', className: 'xsdd-group-count' }, String(group.count)),
        ]),
        h('span', { key: 'list', className: 'xsdd-group-list' }, group.nodes.slice(0, 4).map((node) => h('span', {
          key: node.id,
          className: 'xsdd-group-item',
        }, node.title))),
        h('span', { key: 'more', className: 'xsdd-group-more' }, '进入 →'),
      ];

      if (mode === 'grid') {
        return h('div', { className: 'xsdd-groupgrid' }, groups.map((group) => h('button', {
          key: group.kind,
          type: 'button',
          className: 'xsdd-group-card',
          style: { borderColor: group.color },
          onClick: () => onEnter(group.kind),
        }, cardBody(group))));
      }

      const CARD_W = 268;
      const GAP = 26;
      const STATION_H = 152;
      const axisY = Math.max(200, Math.round(box.h / 2));
      const totalW = groups.length * CARD_W + Math.max(0, groups.length - 1) * GAP;
      const startX = Math.max(34, Math.round((box.w - totalW) / 2));

      const items = groups.map((group, index) => {
        const home = positions[group.kind] ?? { x: startX + index * (CARD_W + GAP), y: axisY + 36 };
        return { group, x: home.x, y: home.y };
      });

      const byKind = new Map(items.map((item) => [item.group.kind, item]));
      const kindOf = new Map();
      for (const group of groups) {
        for (const node of group.nodes) kindOf.set(node.id, group.kind);
      }
      const pairCount = new Map();
      for (const edge of edges ?? []) {
        const a = kindOf.get(edge.from);
        const b = kindOf.get(edge.to);
        if (!a || !b || a === b) continue;
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        pairCount.set(key, (pairCount.get(key) ?? 0) + 1);
      }

      const contentH = Math.max(items.reduce((max, item) => Math.max(max, item.y), axisY) + 380, box.h);
      const contentW = Math.max(items.reduce((max, item) => Math.max(max, item.x + CARD_W), box.w) + 60, box.w);

      return h('div', {
        className: 'xsdd-haxis xsdd-haxis--station',
        ref: hostRef,
        style: { height: `${contentH}px` },
      }, [
        h('div', {
          key: 'rail',
          className: 'xsdd-haxis-line',
          style: { top: `${axisY}px`, width: `${contentW + 3200}px`, right: 'auto' },
        }),
        h('svg', {
          key: 'edges',
          className: 'xsdd-axis-edges',
          width: contentW,
          height: contentH,
        }, Array.from(pairCount.entries()).map(([key, count]) => {
          const [a, b] = key.split('|');
          const left = byKind.get(a);
          const right = byKind.get(b);
          if (!left || !right) return null;
          const ax = left.x + CARD_W / 2;
          const bx = right.x + CARD_W / 2;
          const d = `M ${ax} ${axisY} C ${ax} ${axisY - 64} ${bx} ${axisY - 64} ${bx} ${axisY}`;
          return h('g', { key }, [
            h('path', {
              key: 'p',
              d,
              fill: 'none',
              stroke: '#FFD400',
              strokeWidth: 1.8,
              opacity: 0.55,
              strokeDasharray: '5 5',
              style: { pointerEvents: 'stroke', cursor: 'pointer' },
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                setLineMenu({ pairKey: key, x: event.clientX, y: event.clientY });
              },
            }),
            h('text', {
              key: 'n',
              x: (ax + bx) / 2,
              y: axisY - 68,
              textAnchor: 'middle',
              style: { fontSize: '9.5px', fontWeight: 800, fill: 'var(--dsw-alias-label-secondary)' },
            }, String(count)),
          ]);
        })),
        ...items.map(({ group, x, y }) => h('button', {
          key: group.kind,
          type: 'button',
          className: 'xsdd-station',
          style: { left: `${x}px`, top: `${y}px`, '--tone': group.color },
          onPointerDown: (event) => {
            event.stopPropagation();
            if (event.button !== 0) return;
            dragRef.current = {
              kind: group.kind,
              startX: event.clientX,
              startY: event.clientY,
              base: { x, y },
              moved: false,
            };
          },
          onContextMenu: (event) => {
            event.preventDefault();
            event.stopPropagation();
            setLineMenu({ groupKey: group.kind, x: event.clientX, y: event.clientY });
          },
        }, [
          h('span', {
            key: 'dot',
            className: 'xsdd-haxis-dot',
            style: { top: `${axisY - y - 9}px` },
          }),
          h('span', {
            key: 'stem',
            className: 'xsdd-haxis-stem',
            style: y < axisY
              ? { top: `${STATION_H}px`, height: `${Math.max(0, axisY - y - STATION_H)}px` }
              : { top: `${axisY - y}px`, height: `${Math.max(0, y - axisY)}px` },
          }),
          h('span', { key: 'card', className: 'xsdd-haxis-card' }, cardBody(group)),
        ])),
        lineMenu !== null ? h(MiniMenu, {
          key: 'station-line-menu',
          x: lineMenu.x,
          y: lineMenu.y,
          title: lineMenu.groupKey ? t('menu.ball') : t('menu.line'),
          items: lineMenu.groupKey ? [
            {
              key: 'enter',
              label: t('menu.enter'),
              onClick: () => onEnter(lineMenu.groupKey),
            },
            {
              key: 'delgroup',
              label: t('menu.deleteGroup'),
              danger: true,
              onClick: () => {
                if (typeof onDeleteGroup !== 'function') return;
                const group = groups.find((item) => item.kind === lineMenu.groupKey);
                if (group) onDeleteGroup(group);
              },
            },
          ] : [{
            key: 'del',
            label: t('menu.delete'),
            danger: true,
            onClick: () => {
              const key = lineMenu.pairKey;
              const ids = (edges ?? []).filter((edge) => {
                const a = kindOf.get(edge.from);
                const b = kindOf.get(edge.to);
                if (!a || !b || a === b) return false;
                return (a < b ? `${a}|${b}` : `${b}|${a}`) === key;
              }).map((edge) => edge.id);
              for (const id of ids) {
                if (typeof onRemoveLink === 'function') onRemoveLink(id);
              }
            },
          }],
          onClose: () => setLineMenu(null),
        }) : null,
      ]);
    }

    function TimelineView(props) {
      const { nodes, edges, zoom, selectedId, onSelect, onLink, onRemoveLink, t, scope, kindGroups, onEnter, selection, onToggleSelect, onSetSelection, onDeleteGroup, onUntag, showGroups, nodeGroups, onRenameNodeGroup, onDeleteNodeGroup } = props;
      const [offsets, setOffsets] = useState(() => {
        const saved = readJson('xs-dev-diary:axis-offsets', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const [detached, setDetached] = useState(() => {
        const saved = readJson('xs-dev-diary:axis-detached', null);
        return Array.isArray(saved) ? saved : [];
      });
      const [lineMenu, setLineMenu] = useState(null);
      const [ghost, setGhost] = useState(null);
      const [linkStart, setLinkStart] = useState(null);
      const [draggingId, setDraggingId] = useState(null);
      const [cardMenu, setCardMenu] = useState(null);
      const [hoverEdge, setHoverEdge] = useState(null);
      const [marquee, setMarquee] = useState(null);
      const marqueeRef = useRef(null);
      const [collapsedTags, setCollapsedTags] = useState(() => {
        const saved = readJson('xs-dev-diary:tag-collapsed', null);
        return Array.isArray(saved) ? saved : [];
      });
      const [groupMenu, setGroupMenu] = useState(null);
      const [linkMode, setLinkMode] = useState(false);
      const [linkAnchor, setLinkAnchor] = useState(null);
      const suppressClickRef = useRef(false);
      const [linkFrom, setLinkFrom] = useState(null);
      const [linkHover, setLinkHover] = useState(null);
      const [pick, setPick] = useState(null);
      const dragRef = useRef(null);
      const linkRef = useRef(null);
      const panRef = useRef(null);
      const hostRef = useRef(null);
      const offsetsRef = useRef(offsets);
      offsetsRef.current = offsets;

      useEffect(() => { writeJson('xs-dev-diary:axis-offsets', offsets); }, [offsets]);

      useEffect(() => {
        const onKey = (event) => {
          if (event.key !== 'Escape' || !linkRef.current) return;
          linkRef.current = null;
          setLinkFrom(null);
          setLinkHover(null);
          setGhost(null);
          setLinkStart(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, []);

      useEffect(() => {
        const findTarget = (event, excludeId) => {
          const host = hostRef.current;
          if (!host) return null;
          const cards = host.querySelectorAll('[data-card-id]');
          for (const card of cards) {
            const id = card.getAttribute('data-card-id');
            if (!id || id === excludeId) continue;
            const rect = card.getBoundingClientRect();
            if (event.clientX >= rect.left && event.clientX <= rect.right
              && event.clientY >= rect.top && event.clientY <= rect.bottom) {
              return id;
            }
          }
          return null;
        };

        const onMove = (event) => {
          if (marqueeRef.current) {
            const m = marqueeRef.current;
            m.x1 = event.clientX;
            m.y1 = event.clientY;
            if (!m.moved && Math.abs(m.x1 - m.x0) + Math.abs(m.y1 - m.y0) > 8) m.moved = true;
            setMarquee({ x0: m.x0, y0: m.y0, x1: m.x1, y1: m.y1 });
            return;
          }
          const pan = panRef.current;
          if (pan) {
            const host = hostRef.current;
            if (host) {
              host.scrollLeft = pan.left - (event.clientX - pan.startX);
              host.scrollTop = pan.top - (event.clientY - pan.startY);
            }
            return;
          }
          const link = linkRef.current;
          if (link) {
            const target = findTarget(event, link.from);
            link.x = event.clientX;
            link.y = event.clientY;
            const host = hostRef.current;
            const z = Number(zoom) || 1;
            if (host) {
              const box = host.getBoundingClientRect();
              setGhost({
                x: (event.clientX - box.left) / z + host.scrollLeft,
                y: (event.clientY - box.top) / z + host.scrollTop,
              });
            }
            setLinkFrom({ from: link.from, x: event.clientX, y: event.clientY });
            setLinkHover(target && target !== link.from ? target : null);
            return;
          }
          const drag = dragRef.current;
          if (!drag) return;
          const dx = event.clientX - drag.startX;
          const dy = event.clientY - drag.startY;
          if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
          drag.moved = true;
          setOffsets((prev) => ({
            ...prev,
            [drag.id]: {
              x: Math.max(-160, Math.min(160, drag.base.x + dx)),
              y: Math.max(-240, Math.min(240, drag.base.y + dy)),
            },
          }));
        };

        const onUp = (event) => {
          if (marqueeRef.current) {
            const m = marqueeRef.current;
            marqueeRef.current = null;
            setMarquee(null);
            if (m.moved) {
              const host = hostRef.current;
              const left = Math.min(m.x0, m.x1);
              const right = Math.max(m.x0, m.x1);
              const top = Math.min(m.y0, m.y1);
              const bottom = Math.max(m.y0, m.y1);
              const hits = [];
              if (host) {
                for (const card of host.querySelectorAll('[data-card-id]')) {
                  const rect = card.getBoundingClientRect();
                  if (rect.right > left && rect.left < right && rect.bottom > top && rect.top < bottom) {
                    hits.push(card.getAttribute('data-card-id'));
                  }
                }
              }
              if (hits.length > 0) {
                if (typeof onSetSelection === 'function') onSetSelection(hits);
              } else if (typeof onSetSelection === 'function') {
                onSetSelection([]);
              }
            }
            event.preventDefault();
            return;
          }
          panRef.current = null;
          const link = linkRef.current;
          if (link) {
            linkRef.current = null;
            dragRef.current = null;
            setDraggingId(null);
            const target = findTarget(event, link.from);
            setLinkFrom(null);
            setLinkHover(null);
            setGhost(null);
            setLinkStart(null);
            setDraggingId(null);
            if (target && target !== link.from) {
              setPick({ from: link.from, to: target, x: event.clientX, y: event.clientY });
            }
            return;
          }
          const drag = dragRef.current;
          dragRef.current = null;
          setDraggingId(null);
          if (!drag) return;
          if (!drag.moved) {
            onSelect(drag.id);
            return;
          }
          suppressClickRef.current = true;
          writeJson('xs-dev-diary:axis-offsets', offsetsRef.current);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, [onSelect]);

      if (scope === null && kindGroups.length > 1) {
        return h(GroupGrid, { groups: kindGroups, edges, onRemoveLink, onDeleteGroup, t, onEnter, variant: 'axis' });
      }

      const ordered = nodes.slice().sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      const byId = new Map(ordered.map((node) => [node.id, node]));

      const offsetOf = (id) => {
        const raw = offsets[id];
        if (typeof raw === 'number') return { x: 0, y: raw };
        if (raw && typeof raw === 'object') {
          return { x: Number(raw.x) || 0, y: Number(raw.y) || 0 };
        }
        return { x: 0, y: 0 };
      };
      const CARD_H = 150;

      const indexOf = new Map(ordered.map((node, index) => [node.id, index]));
      const ITEM_W = 268;
      const ITEM_GAP = 22;
      const PAD = 34;
      const AXIS_Y = 260;
      const RAIL_Y = 244;
      const xOf = (index) => PAD + index * (ITEM_W + ITEM_GAP) + ITEM_W / 2;
      const contentWidth = PAD * 2 + ordered.length * ITEM_W + Math.max(0, ordered.length - 1) * ITEM_GAP;

      const TAG_COLORS = ['#00D1FF', '#FFD400', '#FF4D6D', '#7C4DFF', '#00E38C', '#FF7A00', '#FF8FB1', '#9BE15D'];
      const tagBoxes = (() => {
        if (showGroups === false || !Array.isArray(nodeGroups) || nodeGroups.length === 0) return [];
        const out = [];
        for (const group of nodeGroups) {
          const members = (group.members || []).filter((id) => indexOf.has(id));
          if (members.length < 1) continue;
          const rects = members.map((id) => {
            const index = indexOf.get(id);
            const off = offsetOf(id);
            const cx = xOf(index) + off.x;
            const top = AXIS_Y + 34 + off.y;
            return { left: cx - 134, top, right: cx + 134, bottom: top + 150 };
          });
          out.push({
            tag: group.name,
            groupId: group.id,
            color: group.color || '#00D1FF',
            count: members.length,
            ids: members,
            left: Math.min(...rects.map((r) => r.left)) - 18,
            top: Math.min(...rects.map((r) => r.top)) - 34,
            right: Math.max(...rects.map((r) => r.right)) + 18,
            bottom: Math.max(...rects.map((r) => r.bottom)) + 16,
          });
        }
        return out;
      })();
      const collapsedSet = new Set(collapsedTags);
      const toggleTag = (tag) => {
        setCollapsedTags((prev) => {
          const next = prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag];
          writeJson('xs-dev-diary:tag-collapsed', next);
          return next;
        });
      };

      return h('div', { className: 'xsdd-timeline' }, [
        h('div', { key: 'bar', className: 'xsdd-timeline-bar' }, [
          h('button', {
            key: 'linkmode',
            type: 'button',
            className: 'xsdd-linkmode',
            'data-on': linkMode ? 'true' : 'false',
            onClick: () => {
              setLinkMode((value) => !value);
              setLinkAnchor(null);
            },
          }, linkMode ? t('link.mode.on') : t('link.mode.off')),
          linkAnchor !== null ? h('span', { key: 'hint', className: 'xsdd-timeline-hint' }, t('link.mode.pick')) : null,
          linkAnchor !== null ? h('button', {
            key: 'cancel',
            type: 'button',
            className: 'xsdd-linkmode',
            onClick: () => {
              setLinkMode(false);
              setLinkAnchor(null);
            },
          }, t('editor.cancel')) : null,
        ]),
        h('div', {
          key: 'canvas',
        className: 'xsdd-haxis xsdd-haxis--center',
        ref: hostRef,
        onPointerDown: (event) => {
          if (event.button === 2) {
            marqueeRef.current = {
              x0: event.clientX,
              y0: event.clientY,
              x1: event.clientX,
              y1: event.clientY,
              moved: false,
            };
            setMarquee({ x0: event.clientX, y0: event.clientY, x1: event.clientX, y1: event.clientY });
            event.preventDefault();
            return;
          }
          if (event.button !== 0) return;
          if (!event.altKey && event.target.closest('[data-node-id]')) return;
          const host = event.currentTarget;
          panRef.current = {
            startX: event.clientX,
            startY: event.clientY,
            left: host.scrollLeft,
            top: host.scrollTop,
          };
        },
        onContextMenu: (event) => {
          if (event.target === event.currentTarget) event.preventDefault();
        },
      }, [
        h('div', {
          key: 'line',
          className: 'xsdd-haxis-line',
          style: { width: `${contentWidth + 3200}px`, right: 'auto' },
        }),
        h('svg', {
          key: 'tagboxes',
          className: 'xsdd-axis-edges',
          width: contentWidth,
          height: 560,
          style: { pointerEvents: 'none', display: showGroups === false ? 'none' : 'block' },
        }, tagBoxes.map((box) => {
          const collapsed = collapsedSet.has(box.tag);
          const cx = (box.left + box.right) / 2;
          const cy = (box.top + box.bottom) / 2;
          const radius = Math.hypot((box.right - box.left) / 2, (box.bottom - box.top) / 2) + 18;
          const labelW = Math.min(230, 46 + box.tag.length * 9.4 + String(box.count).length * 8);
          return h('g', { key: `tag-${box.tag}` }, [
            h('circle', {
              key: 'ring',
              cx,
              cy,
              r: radius,
              fill: box.color,
              fillOpacity: collapsed ? 0 : 0.055,
              stroke: box.color,
              strokeWidth: collapsed ? 3 : 2.4,
              strokeDasharray: collapsed ? 'none' : '11 10',
              style: { filter: `drop-shadow(0 0 9px ${box.color}99)` },
            }),
            h('g', {
              key: 'head',
              transform: `translate(${cx - labelW / 2}, ${cy - radius - 18})`,
              style: { pointerEvents: 'auto', cursor: 'pointer' },
              onClick: (event) => {
                event.stopPropagation();
                if (typeof onSetSelection === 'function') onSetSelection(box.ids);
              },
              onDoubleClick: (event) => {
                event.stopPropagation();
                toggleTag(box.tag);
              },
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                setGroupMenu({ tag: box.tag, groupId: box.groupId, ids: box.ids, x: event.clientX, y: event.clientY });
              },
            }, [
              h('rect', {
                key: 'chip',
                x: 0,
                y: 0,
                width: labelW,
                height: 26,
                rx: 13,
                fill: box.color,
                stroke: '#101014',
                strokeWidth: 1.8,
                style: { filter: `drop-shadow(0 0 6px ${box.color}90)` },
              }),
              h('text', {
                key: 'arrow',
                x: 12,
                y: 17.5,
                style: { fontSize: '11px', fontWeight: 800, fill: '#101014' },
              }, collapsed ? '▸' : '▾'),
              h('text', {
                key: 'name',
                x: 27,
                y: 17.5,
                style: { fontSize: '11.5px', fontWeight: 800, fill: '#101014' },
              }, `${String(box.tag).slice(0, 12)} · ${box.count}`),
            ]),
          ]);
        })),
        h('svg', {
          key: 'edges',
          className: 'xsdd-axis-edges',
          width: contentWidth,
          height: 560,
        }, (edges ?? [])
          .filter((edge) => indexOf.has(edge.from) && indexOf.has(edge.to))
          .map((edge) => {
            const fromOff = offsetOf(edge.from);
            const toOff = offsetOf(edge.to);
            const ax = xOf(indexOf.get(edge.from)) + fromOff.x;
            const bx = xOf(indexOf.get(edge.to)) + toOff.x;
            const ay = AXIS_Y + 34 + fromOff.y;
            const by = AXIS_Y + 34 + toOff.y;
            const span = Math.abs(ax - bx);
            const lift = Math.min(ay, by) - Math.max(38, Math.min(110, span * 0.16));
            const d = `M ${ax} ${ay} C ${ax} ${lift} ${bx} ${lift} ${bx} ${by}`;
            const ctrlX = (ax + bx) / 2;
            const midX = 0.25 * ax + 0.5 * ctrlX + 0.25 * bx;
            const midY = 0.25 * ay + 0.5 * lift + 0.25 * by;
            return h('g', { key: edge.id }, [
              h('path', {
                key: 'hit',
                d,
                fill: 'none',
                stroke: 'transparent',
                strokeWidth: 34,
                style: { pointerEvents: 'stroke', cursor: 'pointer' },
                onPointerEnter: () => setHoverEdge(edge.id),
                onPointerLeave: () => setHoverEdge((current) => (current === edge.id ? null : current)),
                onContextMenu: (event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setLineMenu({ kind: 'edge', id: edge.id, x: event.clientX, y: event.clientY });
                },
              }),
              h('path', {
                key: 'line',
                d,
                fill: 'none',
                stroke: '#FFD400',
                strokeWidth: hoverEdge === edge.id ? 4.2 : 2.6,
                opacity: hoverEdge === edge.id ? 1 : 0.85,
                strokeDasharray: '7 6',
                strokeLinecap: 'round',
                style: {
                  pointerEvents: 'none',
                  filter: hoverEdge === edge.id
                    ? 'drop-shadow(0 0 8px rgba(255,212,0,.95))'
                    : 'drop-shadow(0 0 4px rgba(255,212,0,.55))',
                  transition: 'stroke-width .14s ease, opacity .14s ease',
                },
              }),
              hoverEdge === edge.id ? h('g', {
                key: 'act',
                transform: `translate(${midX}, ${midY})`,
                style: { cursor: 'pointer' },
                onClick: (event) => {
                  event.stopPropagation();
                  if (typeof onRemoveLink === 'function') onRemoveLink(edge.id);
                },
              }, [
                h('circle', {
                  key: 'c',
                  r: 12,
                  fill: '#101014',
                  stroke: '#FFD400',
                  strokeWidth: 2,
                }),
                h('text', {
                  key: 't',
                  y: 4,
                  textAnchor: 'middle',
                  style: { fontSize: '11px', fontWeight: 800, fill: '#FFD400' },
                }, '删'),
              ]) : null,
            ]);
          })),
        ghost !== null && linkFrom !== null && linkStart !== null ? (() => {
          return h('g', { key: 'ghost' }, [
            h('circle', {
              key: 'from',
              cx: linkStart.x,
              cy: linkStart.y,
              r: 5,
              fill: '#FFD400',
              stroke: '#101014',
              strokeWidth: 1.6,
            }),
            h('path', {
              key: 'line',
              d: `M ${linkStart.x} ${linkStart.y} Q ${(linkStart.x + ghost.x) / 2} ${Math.min(linkStart.y, ghost.y) - 40} ${ghost.x} ${ghost.y}`,
              fill: 'none',
              stroke: '#FFD400',
              strokeWidth: 2.8,
              strokeDasharray: '8 6',
              opacity: 0.95,
              style: {
                pointerEvents: 'none',
                filter: 'drop-shadow(0 0 6px rgba(255,212,0,.85))',
              },
            }),
            h('circle', {
              key: 'to',
              cx: ghost.x,
              cy: ghost.y,
              r: 7,
              fill: 'none',
              stroke: '#FFD400',
              strokeWidth: 2.4,
              style: { pointerEvents: 'none' },
            }),
          ]);
        })() : null,
        ...ordered.map((node) => {
          const offset = Number(offsets[node.id]) || 0;
          const off = offsetOf(node.id);
          return h('div', {
            key: node.id,
            className: 'xsdd-haxis-item xsdd-haxis-item--center',
            style: { '--tone': kindColor(node.kind) },
          }, [
            h('span', {
              key: 'dot',
              className: 'xsdd-haxis-dot',
              style: { left: `calc(50% + ${off.x}px)` },
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                setLineMenu({ kind: 'stem', id: node.id, x: event.clientX, y: event.clientY });
              },
            }),
            h('span', {
              key: 'stem',
              className: 'xsdd-haxis-stem',
              style: detached.includes(node.id)
                ? { display: 'none' }
                : {
                  left: `calc(50% + ${off.x}px)`,
                  ...(off.y > 0
                    ? { top: '260px', height: `${Math.max(0, off.y)}px` }
                    : { top: `${260 + off.y + CARD_H}px`, height: `${Math.max(0, -off.y - CARD_H)}px` }),
                },
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                setLineMenu({ kind: 'stem', id: node.id, x: event.clientX, y: event.clientY });
              },
            }),
            h('div', {
              key: 'card',
              className: 'xsdd-haxis-card xsdd-haxis-card--float',
              'data-card-id': node.id,
              'data-node-id': node.id,
              'data-active': node.id === selectedId ? 'true' : 'false',
              'data-hover': linkHover === node.id ? 'true' : 'false',
              'data-anchor': linkAnchor === node.id ? 'true' : 'false',
              'data-dragging': draggingId === node.id ? 'true' : 'false',
              'data-picked': selection && selection.has(node.id) ? 'true' : 'false',
              style: {
                '--ox': `${off.x}px`,
                '--oy': `${off.y}px`,
                ...((node.tags || []).some((tag) => collapsedSet.has(tag))
                  ? { opacity: 0.1, pointerEvents: 'none' }
                  : {}),
              },
              onPointerDown: (event) => {
                if (event.button !== 0) return;
                setDraggingId(node.id);
                dragRef.current = {
                  id: node.id,
                  startX: event.clientX,
                  startY: event.clientY,
                  base: off,
                  moved: false,
                };
              },
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                setCardMenu({ id: node.id, x: event.clientX, y: event.clientY });
              },
              onClick: (event) => {
                if (event.ctrlKey || event.metaKey || event.shiftKey) {
                  event.stopPropagation();
                  if (typeof onToggleSelect === 'function') onToggleSelect(node.id);
                  return;
                }
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                if (!linkMode) return;
                event.stopPropagation();
                if (linkAnchor === null) {
                  setLinkAnchor(node.id);
                  return;
                }
                if (linkAnchor !== node.id) {
                  setPick({ from: linkAnchor, to: node.id, x: event.clientX, y: event.clientY });
                  setLinkAnchor(null);
                }
              },
            }, [
              h('span', { key: 'time', className: 'xsdd-haxis-time' }, relativeTime(node.createdAt, t)),
              h('span', { key: 'title', className: 'xsdd-haxis-title' }, node.title),
              node.body ? h('span', { key: 'body', className: 'xsdd-haxis-body' }, node.body) : null,
              h('button', {
                key: 'tail',
                type: 'button',
                className: 'xsdd-haxis-tail',
                title: t('menu.linkFrom'),
                onPointerDown: (event) => {
                  event.stopPropagation();
                  if (event.button !== 0) return;
                  const host = hostRef.current;
                  const host2 = event.currentTarget.closest('[data-card-id]');
                  if (!host || !host2) return;
                  const box = host.getBoundingClientRect();
                  const z = Number(zoom) || 1;
                  const rect = host2.getBoundingClientRect();
                  setLinkStart({
                    x: (rect.left + rect.width / 2 - box.left) / z + host.scrollLeft,
                    y: (rect.bottom - box.top) / z + host.scrollTop,
                  });
                  setGhost({
                    x: (rect.left + rect.width / 2 - box.left) / z + host.scrollLeft,
                    y: (rect.bottom - box.top) / z + host.scrollTop + 24,
                  });
                  linkRef.current = { from: node.id, x: event.clientX, y: event.clientY };
                  setLinkFrom({ from: node.id, x: event.clientX, y: event.clientY });
                },
              }, '＋'),
            ]),
          ]);
        }),
        marquee !== null && Math.abs(marquee.x1 - marquee.x0) + Math.abs(marquee.y1 - marquee.y0) > 4 ? (() => {
          const host = hostRef.current;
          if (!host) return null;
          const box = host.getBoundingClientRect();
          const z = Number(zoom) || 1;
          return h('div', {
            key: 'marquee',
            style: {
              position: 'absolute',
              left: `${(Math.min(marquee.x0, marquee.x1) - box.left) / z + host.scrollLeft}px`,
              top: `${(Math.min(marquee.y0, marquee.y1) - box.top) / z + host.scrollTop}px`,
              width: `${Math.abs(marquee.x1 - marquee.x0) / z}px`,
              height: `${Math.abs(marquee.y1 - marquee.y0) / z}px`,
              border: '1.5px dashed #FFD400',
              background: 'rgba(255,212,0,.1)',
              borderRadius: '4px',
              pointerEvents: 'none',
              zIndex: 40,
            },
          });
        })() : null,
        cardMenu !== null ? h(MiniMenu, {
          key: 'card-menu',
          x: cardMenu.x,
          y: cardMenu.y,
          title: t('menu.node'),
          items: [
            {
              key: 'linkfrom',
              label: t('menu.linkFrom'),
              onClick: () => {
                linkRef.current = { from: cardMenu.id, x: cardMenu.x, y: cardMenu.y };
                setLinkFrom({ from: cardMenu.id, x: cardMenu.x, y: cardMenu.y });
                setGhost(null);
              },
            },
            {
              key: 'select',
              label: t('detail.edit'),
              onClick: () => onSelect(cardMenu.id),
            },
            {
              key: 'stem',
              label: detached.includes(cardMenu.id) ? t('menu.reconnect') : t('menu.detach'),
              onClick: () => {
                setDetached((prev) => {
                  const next = prev.includes(cardMenu.id)
                    ? prev.filter((id) => id !== cardMenu.id)
                    : [...prev, cardMenu.id];
                  writeJson('xs-dev-diary:axis-detached', next);
                  return next;
                });
              },
            },
          ],
          onClose: () => setCardMenu(null),
        }) : null,
        groupMenu !== null ? h(MiniMenu, {
          key: 'group-menu',
          x: groupMenu.x,
          y: groupMenu.y,
          title: `${groupMenu.tag} · ${groupMenu.ids.length}`,
          items: [
            {
              key: 'pick',
              label: t('menu.selectGroup'),
              onClick: () => {
                if (typeof onSetSelection === 'function') onSetSelection(groupMenu.ids);
              },
            },
            {
              key: 'collapse',
              label: collapsedSet.has(groupMenu.tag) ? t('menu.expand') : t('menu.collapse'),
              onClick: () => toggleTag(groupMenu.tag),
            },
            {
              key: 'rename',
              label: t('menu.renameGroup'),
              onClick: () => {
                const name = window.prompt(t('menu.renameGroup.prompt'), groupMenu.tag);
                if (name && typeof onRenameNodeGroup === 'function') onRenameNodeGroup(groupMenu.groupId, name);
              },
            },
            {
              key: 'delete',
              label: t('menu.deleteNodeGroup'),
              danger: true,
              onClick: () => {
                if (typeof onDeleteNodeGroup === 'function') onDeleteNodeGroup(groupMenu.groupId);
              },
            },
            {
              key: 'untag',
              label: t('menu.untag'),
              danger: true,
              onClick: () => {
                if (typeof onUntag === 'function') onUntag(groupMenu.tag, groupMenu.ids);
              },
            },
          ],
          onClose: () => setGroupMenu(null),
        }) : null,
        lineMenu !== null ? h(MiniMenu, {
          key: 'line-menu',
          x: lineMenu.x,
          y: lineMenu.y,
          title: t('menu.line'),
          items: lineMenu.kind === 'edge'
            ? [{
              key: 'del',
              label: t('menu.delete'),
              danger: true,
              onClick: () => {
                if (typeof onRemoveLink === 'function') onRemoveLink(lineMenu.id);
              },
            }]
            : [{
              key: 'toggle',
              label: detached.includes(lineMenu.id) ? t('menu.reconnect') : t('menu.detach'),
              onClick: () => {
                setDetached((prev) => {
                  const next = prev.includes(lineMenu.id)
                    ? prev.filter((id) => id !== lineMenu.id)
                    : [...prev, lineMenu.id];
                  writeJson('xs-dev-diary:axis-detached', next);
                  return next;
                });
              },
            }],
          onClose: () => setLineMenu(null),
        }) : null,
        pick !== null ? h(RelationPicker, {
          key: 'axis-pick',
          fromTitle: (byId.get(pick.from) || {}).title || '',
          toTitle: (byId.get(pick.to) || {}).title || '',
          x: pick.x,
          y: pick.y,
          t,
          onPick: (relation) => {
            const current = pick;
            setPick(null);
            if (typeof onLink === 'function') onLink(current.from, current.to, relation);
          },          onCancel: () => setPick(null),
        }) : null,
        ]),
      ]);
    }

    function DetailPanel(props) {
      const { node, nodes, edges, onSelect, onRemove, onEdit, onRemoveLink, t } = props;
      const byId = useMemo(() => new Map(nodes.map((entry) => [entry.id, entry])), [nodes]);
      const links = useMemo(() => {
        if (!node) return [];
        const list = [];
        for (const edge of edges) {
          if (edge.from === node.id && byId.has(edge.to)) list.push({ edge, other: byId.get(edge.to), direction: 'out' });
          if (edge.to === node.id && byId.has(edge.from)) list.push({ edge, other: byId.get(edge.from), direction: 'in' });
        }
        return list;
      }, [edges, node, byId]);

      if (!node) {
        return h('aside', { className: 'xsdd-detail' }, [
          h('div', { key: 'head', className: 'xsdd-detail-head' }, h('p', { className: 'xsdd-detail-title' }, t('work.detail.title'))),
          h('div', { key: 'body', className: 'xsdd-detail-body' }, h('div', { className: 'xsdd-empty' }, t('work.detail.pick'))),
        ]);
      }

      return h('aside', { className: 'xsdd-detail' }, [
        h('div', { key: 'head', className: 'xsdd-detail-head' }, [
          h('p', { key: 'title', className: 'xsdd-detail-title' }, t('work.detail.title')),
          h('div', { key: 'tools', style: { display: 'flex', gap: '6px', alignItems: 'center' } }, [
            h('button', {
              key: 'edit',
              type: 'button',
              className: 'xsdd-iconbtn',
              onClick: () => onEdit(node),
            }, t('detail.edit')),
            h('span', { key: 'id', style: { fontSize: '10px', color: 'var(--dsw-alias-label-secondary)' } }, node.id),
          ]),
        ]),
        h('div', { key: 'body', className: 'xsdd-detail-body' }, [
          h('div', { key: 'chip', style: { marginTop: '4px' } }, h(KindChip, { kind: node.kind, t })),
          h('div', { key: 'title', className: 'xsdd-detail-node-title' }, node.title),
          h('div', { key: 'meta', style: { fontSize: '11px', color: 'var(--dsw-alias-label-secondary)', display: 'flex', gap: '10px' } }, [
            h('span', { key: 'time' }, relativeTime(node.createdAt, t)),
            h('span', { key: 'status' }, t(`status.${node.status}`)),
          ]),
          h('div', { key: 'body-label', className: 'xsdd-detail-label' }, t('work.detail.body')),
          h('div', { key: 'body', className: 'xsdd-detail-text' }, node.body || t('work.detail.none')),
          node.shots.length > 0 ? h('div', { key: 'shots-block' }, [
            h('div', { key: 'label', className: 'xsdd-detail-label' }, `${t('work.detail.shots')} · ${node.shots.length}`),
            h('div', { key: 'grid', className: 'xsdd-shots' }, node.shots.map((shot, index) => h('a', {
              key: `${shot.path}-${index}`,
              className: 'xsdd-shot',
              href: shotSrc(shot.path),
              target: '_blank',
              rel: 'noreferrer',
              title: shot.path,
            }, [
              h('img', { key: 'img', src: shotSrc(shot.path), alt: shot.caption || shot.path, loading: 'lazy' }),
              h('span', { key: 'cap' }, shot.caption || shot.path.split(/[\\/]/u).pop()),
            ]))),
          ]) : null,
          node.tools.length > 0 ? h('div', { key: 'tools' }, [
            h('div', { key: 'label', className: 'xsdd-detail-label' }, t('work.detail.tools')),
            h('div', { key: 'list', className: 'xsdd-tagline' }, node.tools.map((tool) => h('span', { key: tool, className: 'xsdd-tag' }, tool))),
          ]) : null,
          node.tags.length > 0 ? h('div', { key: 'tags' }, [
            h('div', { key: 'label', className: 'xsdd-detail-label' }, t('work.detail.tags')),
            h('div', { key: 'list', className: 'xsdd-tagline' }, node.tags.map((tag) => h('span', { key: tag, className: 'xsdd-tag' }, `#${tag}`))),
          ]) : null,
          links.length > 0 ? h('div', { key: 'links' }, [
            h('div', { key: 'label', className: 'xsdd-detail-label' }, `${t('work.detail.links')} · ${links.length}`),
            h('div', { key: 'list', className: 'xsdd-links' }, links.map(({ edge, other, direction }) => h('div', {
              key: edge.id,
              className: 'xsdd-linkrow',
            }, [
              h('button', {
                key: 'go',
                type: 'button',
                className: 'xsdd-link',
                onClick: () => onSelect(other.id),
              }, [
                h('span', {
                  key: 'rel',
                  className: 'xsdd-link-rel',
                  style: { background: kindColor(other.kind) },
                }, `${direction === 'in' ? '←' : '→'} ${t(`rel.${edge.relation}`)}`),
                h('span', { key: 'name', className: 'xsdd-link-name' }, other.title),
              ]),
              h('button', {
                key: 'cut',
                type: 'button',
                className: 'xsdd-iconbtn',
                title: t('detail.unlink'),
                onClick: () => onRemoveLink(edge.id),
              }, '×'),
            ]))),
          ]) : null,
        ]),
        h('div', { key: 'foot', className: 'xsdd-detail-foot' }, [
          h('button', {
            key: 'remove',
            type: 'button',
            className: 'xsdd-btn xsdd-danger',
            onClick: () => onRemove(node.id),
          }, t('work.detail.remove')),
        ]),
      ]);
    }

    const EMPTY_DRAFT = { kind: 'note', title: '', body: '', tags: '', tools: '', shots: '', parentId: '', status: 'done' };

    function draftFromNode(node) {
      return {
        kind: node.kind,
        title: node.title,
        body: node.body,
        tags: node.tags.join(', '),
        tools: node.tools.join(', '),
        shots: node.shots.map((shot) => (shot.caption ? `${shot.path}|${shot.caption}` : shot.path)).join('\n'),
        parentId: '',
        status: node.status,
      };
    }

    function diaryToMarkdown(state, t) {
      const nodes = (state?.nodes ?? []).slice().sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
      const edges = state?.edges ?? [];
      const lines = [`# ${t('work.title')}`, '', `> ${nodes.length} nodes · ${edges.length} edges · ${new Date().toISOString().slice(0, 10)}`, ''];
      for (const node of nodes) {
        lines.push(`## ${node.title}`, '');
        lines.push(`- **${t('work.kind')}**: ${t(`kind.${node.kind}`)} · **${t('work.status')}**: ${t(`status.${node.status}`)} · \`${node.id}\``);
        if (node.tags.length > 0) lines.push(`- **${t('work.detail.tags')}**: ${node.tags.map((tag) => `#${tag}`).join(' ')}`);
        if (node.tools.length > 0) lines.push(`- **${t('work.detail.tools')}**: ${node.tools.join(', ')}`);
        if (node.shots.length > 0) lines.push(`- **${t('work.detail.shots')}**: ${node.shots.map((shot) => shot.path).join(', ')}`);
        const related = edges.filter((edge) => edge.from === node.id || edge.to === node.id);
        if (related.length > 0) {
          lines.push(`- **${t('work.detail.links')}**: ${related.map((edge) => {
            const other = edge.from === node.id ? edge.to : edge.from;
            const target = nodes.find((entry) => entry.id === other);
            return `${edge.from === node.id ? '→' : '←'} ${t(`rel.${edge.relation}`)} ${target ? target.title : other}`;
          }).join(' · ')}`);
        }
        if (node.body.length > 0) lines.push('', node.body);
        lines.push('');
      }
      return lines.join('\n');
    }

    function NodeEditor(props) {
      const { mode, node, nodes, initialParent, initialKind, t, onClose, onSave, onRemove } = props;
      const [draft, setDraft] = useState(() => (node ? draftFromNode(node) : { ...EMPTY_DRAFT, parentId: initialParent || '', kind: initialKind || 'note' }));
      const [parentQuery, setParentQuery] = useState('');
      const parentOptions = useMemo(() => {
        const needle = parentQuery.trim().toLowerCase();
        const list = nodes.filter((entry) => !node || entry.id !== node.id);
        if (needle.length === 0) return list.slice(0, 300);
        return list
          .filter((entry) => `${entry.title}\n${entry.tags.join(' ')}\n${entry.kind}`.toLowerCase().includes(needle))
          .slice(0, 200);
      }, [nodes, parentQuery, node]);
      const [busy, setBusy] = useState(false);
      const draftRef = useRef(draft);
      draftRef.current = draft;
      const set = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

      const submit = useCallback(async () => {
        const current = draftRef.current;
        if (current.title.trim().length === 0) return;
        setBusy(true);
        await onSave(current);
        setBusy(false);
      }, [onSave]);

      useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); }
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); submit(); }
        };
        document.addEventListener('keydown', onKey, true);
        return () => document.removeEventListener('keydown', onKey, true);
      }, [onClose, submit]);

      return h('div', {
        className: 'xsdd-modal-mask',
        onPointerDown: (event) => { if (event.target === event.currentTarget) onClose(); },
      }, h('div', { className: 'xsdd-modal' }, [
        h('div', { key: 'head', className: 'xsdd-modal-head' }, [
          h('h3', { key: 'title', className: 'xsdd-modal-title' }, mode === 'create' ? t('editor.create') : t('editor.edit')),
          node ? h('span', { key: 'id', style: { fontSize: '10px', color: 'var(--dsw-alias-label-secondary)' } }, node.id) : null,
          h('button', { key: 'x', type: 'button', className: 'xsdd-iconbtn', onClick: onClose }, 'Esc'),
        ]),
        h('div', { key: 'body', className: 'xsdd-modal-body' }, [
          h('div', { key: 'title', className: 'xsdd-field' }, [
            h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.title')),
            h('input', {
              key: 'i',
              className: 'xsdd-input',
              value: draft.title,
              placeholder: t('editor.title.ph'),
              autoFocus: true,
              onChange: (event) => set('title', event.target.value),
            }),
          ]),
          h('div', { key: 'kind', className: 'xsdd-field' }, [
            h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.kind')),
            h('div', { key: 'p', className: 'xsdd-kindpick' }, KIND_ORDER.map((kind) => h('button', {
              key: kind,
              type: 'button',
              'data-on': draft.kind === kind ? 'true' : 'false',
              style: draft.kind === kind ? { background: kindColor(kind), color: '#101014' } : undefined,
              onClick: () => set('kind', kind),
            }, t(`kind.${kind}`)))),
          ]),
          h('div', { key: 'body', className: 'xsdd-field' }, [
            h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.body')),
            h('textarea', {
              key: 't',
              className: 'xsdd-textarea',
              value: draft.body,
              placeholder: t('editor.body.ph'),
              onChange: (event) => set('body', event.target.value),
            }),
          ]),
          h('div', { key: 'row1', className: 'xsdd-field-row' }, [
            h('div', { key: 'tags', className: 'xsdd-field', style: { flex: 1 } }, [
              h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.tags')),
              h('input', {
                key: 'i',
                className: 'xsdd-input',
                value: draft.tags,
                placeholder: 'ui, capsule',
                onChange: (event) => set('tags', event.target.value),
              }),
            ]),
            h('div', { key: 'tools', className: 'xsdd-field', style: { flex: 1 } }, [
              h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.tools')),
              h('input', {
                key: 'i',
                className: 'xsdd-input',
                value: draft.tools,
                placeholder: 'React 18, node:fs',
                onChange: (event) => set('tools', event.target.value),
              }),
            ]),
          ]),
          h('div', { key: 'shots', className: 'xsdd-field' }, [
            h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.shots')),
            h('textarea', {
              key: 't',
              className: 'xsdd-textarea',
              style: { minHeight: '62px' },
              value: draft.shots,
              placeholder: 'D:\\shots\\one.png|说明',
              onChange: (event) => set('shots', event.target.value),
            }),
          ]),
          mode === 'create' ? h('div', { key: 'parent', className: 'xsdd-field' }, [
            h('label', { key: 'l', className: 'xsdd-field-label' }, t('editor.parent')),
            h('input', {
              key: 'q',
              className: 'xsdd-input',
              style: { marginBottom: '6px' },
              placeholder: t('editor.parent.search'),
              value: parentQuery,
              onChange: (event) => setParentQuery(event.target.value),
            }),
            h('select', {
              key: 's',
              className: 'xsdd-select',
              value: draft.parentId,
              onChange: (event) => set('parentId', event.target.value),
            }, [
              h('option', { key: 'none', value: '' }, t('editor.parent.none')),
              ...parentOptions.map((entry) => h('option', { key: entry.id, value: entry.id }, `${t(`kind.${entry.kind}`)} · ${entry.title}`)),
            ]),
          ]) : null,
        ]),
        h('div', { key: 'foot', className: 'xsdd-modal-foot' }, [
          node ? h('button', {
            key: 'remove',
            type: 'button',
            className: 'xsdd-btn xsdd-danger',
            style: { marginRight: 'auto' },
            onClick: () => onRemove(node.id),
          }, t('editor.remove')) : null,
          h('button', { key: 'cancel', type: 'button', className: 'xsdd-btn', 'data-ghost': 'true', onClick: onClose }, t('editor.cancel')),
          h('button', {
            key: 'save',
            type: 'button',
            className: 'xsdd-btn',
            'data-primary': 'true',
            disabled: busy,
            onClick: submit,
          }, t('editor.save')),
        ]),
      ]));
    }

    function MiniMenu(props) {
      const { x, y, title, items, onClose } = props;
      const left = Math.max(12, Math.min(window.innerWidth - 240, x));
      const top = Math.max(12, Math.min(window.innerHeight - 40 - items.length * 36, y));
      return h('div', { className: 'xsdd-edge-menu-mask', onPointerDown: onClose }, h('div', {
        className: 'xsdd-edge-menu',
        style: { left: `${left}px`, top: `${top}px` },
        onPointerDown: (event) => event.stopPropagation(),
      }, [
        h('div', { key: 'h', className: 'xsdd-menu-title' }, title),
        ...items.map((item) => h('button', {
          key: item.key,
          type: 'button',
          'data-danger': item.danger ? 'true' : 'false',
          onClick: () => { onClose(); item.onClick(); },
        }, item.label)),
      ]));
    }

    function RenamePopover(props) {
      const { x, y, heading, value, t, onCommit, onCancel } = props;
      const [text, setText] = useState(value ?? '');
      const left = Math.max(12, Math.min(window.innerWidth - 330, x));
      const top = Math.max(12, Math.min(window.innerHeight - 200, y));
      const submit = () => onCommit(String(text).trim());
      return h('div', { className: 'xsdd-rename-mask', onPointerDown: onCancel }, h('div', {
        className: 'xsdd-rename',
        style: { left: `${left}px`, top: `${top}px` },
        onPointerDown: (event) => event.stopPropagation(),
      }, [
        h('div', { key: 'h', className: 'xsdd-menu-title' }, heading),
        h('input', {
          key: 'i',
          className: 'xsdd-input',
          value: text,
          autoFocus: true,
          onChange: (event) => setText(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter') { event.preventDefault(); submit(); }
            if (event.key === 'Escape') { event.preventDefault(); onCancel(); }
          },
        }),
        h('div', { key: 'foot', style: { display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' } }, [
          h('button', { key: 'c', type: 'button', className: 'xsdd-btn', 'data-ghost': 'true', onClick: onCancel }, t('editor.cancel')),
          h('button', { key: 's', type: 'button', className: 'xsdd-btn', 'data-primary': 'true', onClick: submit }, t('editor.save')),
        ]),
      ]));
    }

    function EdgeMenu(props) {
      const { x, y, t, onDelete, onBranch, onClose } = props;
      const left = Math.max(12, Math.min(window.innerWidth - 230, x));
      const top = Math.max(12, Math.min(window.innerHeight - 150, y));
      return h('div', { className: 'xsdd-edge-menu-mask', onPointerDown: onClose }, h('div', {
        className: 'xsdd-edge-menu',
        style: { left: `${left}px`, top: `${top}px` },
        onPointerDown: (event) => event.stopPropagation(),
      }, [
        h('div', {
          key: 'h',
          style: { fontSize: '10px', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--dsw-alias-label-secondary)', padding: '2px 8px 4px' },
        }, t('edge.menu')),
        h('button', { key: 'branch', type: 'button', onClick: onBranch }, t('edge.branch')),
        h('button', { key: 'delete', type: 'button', 'data-danger': 'true', onClick: onDelete }, t('edge.delete')),
      ]));
    }

    function RelationPicker(props) {
      const { fromTitle, toTitle, x, y, t, onPick, onCancel } = props;
      const left = Math.max(12, Math.min(window.innerWidth - 260, x));
      const top = Math.max(12, Math.min(window.innerHeight - 160, y));
      return h('div', { className: 'xsdd-relpicker', style: { left: `${left}px`, top: `${top}px` } }, [
        h('div', {
          key: 'head',
          style: { width: '100%', fontSize: '10px', lineHeight: 1.4, color: 'var(--dsw-alias-label-secondary)', padding: '2px 4px 6px' },
        }, `${fromTitle} → ${toTitle}`),
        ...RELATIONS.map((relation) => h('button', {
          key: relation,
          type: 'button',
          onClick: () => onPick(relation),
        }, t(`rel.${relation}`))),
        h('button', {
          key: 'cancel',
          type: 'button',
          style: { borderColor: '#FF4D6D', color: '#FF4D6D' },
          onClick: onCancel,
        }, '×'),
      ]);
    }

    function WorkbenchPage(props) {
      const { store, refresh, t, selectPanel } = props;
      const snapshot = useStore(store);
      const state = snapshot.state;
      const allNodes = state?.nodes ?? [];
      const nodes = allNodes.filter((node) => !node.deletedAt);
      const trashNodes = allNodes.filter((node) => Boolean(node.deletedAt));
      const edges = state?.edges ?? [];
      const recording = state?.settings?.recording === true;
      const [view, setView] = useState(() => {
        const raw = readJson(VIEW_KEY, 'net');
        return raw === 'tree' || raw === 'line' ? raw : 'net';
      });
      const [selectedId, setSelectedId] = useState(null);
      const [query, setQuery] = useState('');
      const [editor, setEditor] = useState(null);
      const [toast, setToast] = useState('');
      const [muted, setMuted] = useState(() => new Set());
      const [scope, setScope] = useState(null);
      const [groupBy, setGroupBy] = useState(() => {
        const raw = readJson('xs-dev-diary:groupby', 'session');
        return raw === 'kind' ? 'kind' : 'session';
      });
      const [customLabels, setCustomLabels] = useState(() => {
        const saved = readJson('xs-dev-diary:labels', null);
        return saved && typeof saved === 'object' ? saved : {};
      });
      const [trashOpen, setTrashOpen] = useState(false);
      const [selection, setSelection] = useState(() => new Set());
      const [groupPrompt, setGroupPrompt] = useState(false);
      const [showGroups, setShowGroups] = useState(() => readJson('xs-dev-diary:show-groups', true) !== false);
      const [nodeGroups, setNodeGroups] = useState(() => {
        const saved = readJson('xs-dev-diary:node-groups', null);
        return Array.isArray(saved) ? saved : [];
      });
      const saveNodeGroups = useCallback((next) => {
        setNodeGroups(next);
        writeJson('xs-dev-diary:node-groups', next);
      }, []);
      const [zoom, setZoom] = useState(() => {
        const saved = Number(readJson('xs-dev-diary:zoom', 1));
        return Number.isFinite(saved) && saved >= 0.5 && saved <= 1.6 ? saved : 1;
      });
      const toastTimer = useRef(0);
      const bodyRef = useRef(null);

      useEffect(() => {
        const host = bodyRef.current;
        if (!host) return undefined;
        const onWheel = (event) => {
          if (view === 'net' || event.ctrlKey || event.metaKey) return;
          if (event.shiftKey) {
            const axis = host.querySelector('.xsdd-haxis');
            const forest = host.querySelector('.xsdd-forest');
            if (axis) {
              event.preventDefault();
              axis.scrollLeft += event.deltaY;
              return;
            }
            if (forest) {
              event.preventDefault();
              forest.scrollTop += event.deltaY;
              return;
            }
          }
          event.preventDefault();
          const step = event.deltaY < 0 ? 0.06 : -0.06;
          setZoom((value) => Math.max(0.5, Math.min(1.6, Math.round((value + step) * 100) / 100)));
        };
        host.addEventListener('wheel', onWheel, { passive: false });
        return () => host.removeEventListener('wheel', onWheel);
      }, [view, nodes.length]);

      useEffect(() => { writeJson('xs-dev-diary:zoom', zoom); }, [zoom]);

      useEffect(() => { writeJson('xs-dev-diary:labels', customLabels); }, [customLabels]);

      useEffect(() => { refresh(); }, [refresh]);
      useEffect(() => { writeJson(VIEW_KEY, view); }, [view]);

      const notify = useCallback((message) => {
        setToast(String(message));
        window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => setToast(''), 1900);
      }, []);

      useEffect(() => () => window.clearTimeout(toastTimer.current), []);

      useEffect(() => { writeJson('xs-dev-diary:groupby', groupBy); }, [groupBy]);

      const sessionKeyOf = useCallback((node) => {
        if (groupBy === 'kind') return node.kind;
        const source = node.source && typeof node.source === 'object' ? node.source : {};
        return source.sessionId ? String(source.sessionId) : 'workbench';
      }, [groupBy]);

      const kindGroups = useMemo(() => {
        if (groupBy === 'kind') {
          return KIND_ORDER
            .map((kind) => ({
              kind,
              label: customLabels[kind] || t(`kind.${kind}`),
              color: kindColor(kind),
              nodes: nodes.filter((node) => node.kind === kind),
            }))
            .filter((group) => group.nodes.length > 0)
            .map((group) => ({ ...group, count: group.nodes.length }));
        }
        const palette = ['#FFD400', '#00D1FF', '#FF4D6D', '#7C4DFF', '#00E38C', '#FF7A00', '#FF8FB1', '#9BE15D', '#FFB3C7', '#C7D0DA'];
        const map = new Map();
        for (const node of nodes) {
          const key = sessionKeyOf(node);
          const source = node.source && typeof node.source === 'object' ? node.source : {};
          const title = source.sessionTitle ? String(source.sessionTitle) : '';
          const entry = map.get(key) ?? { kind: key, label: '', nodes: [] };
          if (title.length > 0 && entry.label.length === 0) entry.label = title;
          entry.nodes.push(node);
          map.set(key, entry);
        }
        return Array.from(map.values())
          .sort((a, b) => b.nodes.length - a.nodes.length)
          .map((group, index) => ({
            ...group,
            label: customLabels[group.kind]
              || (group.label.length > 0 ? group.label : (group.kind === 'workbench' ? t('group.workbench') : group.kind.slice(0, 8))),
            color: palette[index % palette.length],
            count: group.nodes.length,
          }));
      }, [nodes, groupBy, sessionKeyOf, customLabels, t]);

      const scopedNodes = useMemo(() => (scope === null ? nodes : nodes.filter((node) => sessionKeyOf(node) === scope)), [nodes, scope, sessionKeyOf]);

      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return scopedNodes.filter((node) => {
          if (muted.has(node.kind)) return false;
          if (needle.length === 0) return true;
          return `${node.title}\n${node.body}\n${node.tags.join(' ')}\n${node.tools.join(' ')}`.toLowerCase().includes(needle);
        });
      }, [scopedNodes, query, muted]);

      const visibleIds = useMemo(() => new Set(filtered.map((node) => node.id)), [filtered]);
      const visibleEdges = useMemo(() => edges.filter((edge) => visibleIds.has(edge.from) && visibleIds.has(edge.to)), [edges, visibleIds]);
      const selectedNode = useMemo(() => nodes.find((node) => node.id === selectedId) ?? null, [nodes, selectedId]);

      useEffect(() => {
        if (scope !== null && !kindGroups.some((group) => group.kind === scope)) setScope(null);
      }, [kindGroups, scope]);

      useEffect(() => {
        if (selectedId !== null && !nodes.some((node) => node.id === selectedId)) setSelectedId(null);
      }, [nodes, selectedId]);

      useEffect(() => {
        const onKey = (event) => {
          const tag = String(event.target?.tagName ?? '').toLowerCase();
          const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable === true;
          if (typing || editor !== null) return;
          if (event.key === 'n' || event.key === 'N') {
            event.preventDefault();
            setEditor({ mode: 'create', parentId: selectedId ?? '', kind: groupBy === 'kind' ? (scope ?? 'note') : 'note' });
          }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
      }, [editor, selectedId]);

      const setRecording = async (next) => {
        await postOp({ op: 'record', on: next });
        refresh();
      };

      const removeNode = async (id) => {
        await postOp({ op: 'remove', id });
        setSelectedId(null);
        setEditor(null);
        refresh();
        notify(t('toast.saved'));
      };

      const saveNode = async (draft) => {
        const payload = {
          kind: draft.kind,
          title: draft.title.trim(),
          body: draft.body,
          tags: draft.tags,
          tools: draft.tools,
          shots: draft.shots,
          status: draft.status,
        };
        let result;
        if (editor !== null && editor.mode === 'edit' && editor.node) {
          result = await postOp({ op: 'update', id: editor.node.id, ...payload });
          if (result?.ok) setSelectedId(editor.node.id);
        } else {
          result = await postOp({
            op: 'add',
            ...payload,
            parentId: draft.parentId,
            origin: 'workbench',
            sessionId: groupBy === 'session' && scope ? scope : 'workbench',
            sessionTitle: groupBy === 'session' && scopeGroup ? scopeGroup.label : '',
          });
          if (result?.ok && result.nodeId) setSelectedId(result.nodeId);
        }
        if (result?.ok) {
          setEditor(null);
          refresh();
          notify(t('toast.saved'));
        } else {
          notify(result?.error ?? t('toast.failed'));
        }
      };

      const createLink = async (from, to, relation, branchFrom) => {
        const result = await postOp({ op: 'link', from, to, relation, branchFrom });
        if (result?.ok) {
          refresh();
          notify(t('toast.saved'));
        } else {
          notify(result?.error ?? t('toast.failed'));
        }
      };

      const removeLink = async (id) => {
        const result = await postOp({ op: 'unlink', id });
        if (result?.ok) refresh();
      };

      const renameNode = async (id, title) => {
        const result = await postOp({ op: 'update', id, title });
        if (result?.ok) {
          refresh();
          notify(t('toast.saved'));
        } else {
          notify(result?.error ?? t('toast.failed'));
        }
      };

      const renameGroup = useCallback((key, label) => {
        setCustomLabels((prev) => ({ ...prev, [key]: label }));
      }, []);

      const GROUP_COLORS = ['#00D1FF', '#FFD400', '#FF4D6D', '#7C4DFF', '#00E38C', '#FF7A00', '#FF8FB1', '#9BE15D'];
      const createNodeGroup = (name, ids) => {
        const clean = String(name).trim();
        if (clean.length === 0 || ids.length === 0) return;
        const color = GROUP_COLORS[nodeGroups.length % GROUP_COLORS.length];
        const stripped = nodeGroups
          .map((group) => ({ ...group, members: group.members.filter((id) => !ids.includes(id)) }))
          .filter((group) => group.members.length > 0);
        saveNodeGroups([...stripped, { id: `g-${Date.now()}`, name: clean, color, members: ids }]);
        notify(t('bulk.group.done2').replace('{n}', String(ids.length)).replace('{tag}', clean));
      };
      const renameNodeGroup = (id, name) => {
        const clean = String(name).trim();
        if (clean.length === 0) return;
        saveNodeGroups(nodeGroups.map((group) => (group.id === id ? { ...group, name: clean } : group)));
      };
      const deleteNodeGroup = (id) => {
        saveNodeGroups(nodeGroups.filter((group) => group.id !== id));
      };

      const untagGroup = async (tag, ids) => {        await Promise.all(ids.map(async (id) => {
          const node = nodes.find((entry) => entry.id === id);
          if (!node) return;
          await postOp({ op: 'update', id, tags: (node.tags || []).filter((item) => item !== tag) });
        }));
        refresh();
        notify(t('bulk.untag.done').replace('{tag}', tag));
      };

      const deleteGroup = async (group) => {        const ids = (group && Array.isArray(group.nodes) ? group.nodes : []).map((entry) => entry.id);
        if (ids.length === 0) return;
        await Promise.all(ids.map((id) => postOp({ op: 'remove', id })));
        refresh();
        notify(t('trash.groupMoved').replace('{n}', String(ids.length)));
      };

      const copyMarkdown = async () => {
        const markdown = diaryToMarkdown(state, t);
        try {
          await navigator.clipboard.writeText(markdown);
          notify(t('toast.copied'));
        } catch {
          const area = document.createElement('textarea');
          area.value = markdown;
          document.body.appendChild(area);
          area.select();
          try {
            document.execCommand('copy');
            notify(t('toast.copied'));
          } catch {
            notify(t('toast.failed'));
          }
          area.remove();
        }
      };

      const toggleKind = (kind) => {
        setMuted((previous) => {
          const next = new Set(previous);
          if (next.has(kind)) next.delete(kind);
          else next.add(kind);
          return next;
        });
      };

      const header = h('header', { key: 'bar', className: 'xsdd-bar' }, [
        h('div', { key: 'brand', className: 'xsdd-brand' }, [
          h('div', { key: 'title', className: 'xsdd-brand-title' }, [
            h('span', { key: 'mark', style: { display: 'inline-block', width: '12px', height: '12px', borderRadius: '4px', background: '#FFD400', border: '2px solid #101014' } }),
            t('work.title'),
            recording ? h('span', { key: 'badge', className: 'xsdd-brand-badge' }, 'REC') : null,
          ]),
          h('div', { key: 'sub', className: 'xsdd-brand-sub', title: t('work.subtitle') }, t('work.count').replace('{n}', String(nodes.length)).replace('{m}', String(edges.length))),
        ]),
        h('div', { key: 'tabs', className: 'xsdd-tabs' }, ['net', 'tree', 'line'].map((id) => h('button', {
          key: id,
          type: 'button',
          className: 'xsdd-tab',
          'data-active': view === id ? 'true' : 'false',
          onClick: () => setView(id),
        }, t(`work.view.${id}`)))),
        h('div', { key: 'right', className: 'xsdd-bar-right' }, [
          h('button', {
            key: 'new',
            type: 'button',
            className: 'xsdd-btn',
            'data-primary': 'true',
            title: `${t('work.new')} · N`,
            onClick: () => setEditor({ mode: 'create', parentId: selectedId ?? '', kind: groupBy === 'kind' ? (scope ?? 'note') : 'note' }),
          }, `＋ ${t('work.new')}`),
          h('input', {
            key: 'search',
            className: 'xsdd-search',
            value: query,
            placeholder: t('work.search'),
            onChange: (event) => setQuery(event.target.value),
          }),
          h('button', { key: 'export', type: 'button', className: 'xsdd-btn', 'data-ghost': 'true', onClick: copyMarkdown }, t('work.export')),
          h('button', {
            key: 'groups',
            type: 'button',
            className: 'xsdd-btn',
            'data-ghost': 'true',
            title: t('work.groups.hint'),
            onClick: () => {
              setShowGroups((prev) => {
                const next = !prev;
                writeJson('xs-dev-diary:show-groups', next);
                return next;
              });
            },
          }, `${t('work.groups')} · ${showGroups ? 'ON' : 'OFF'}`),
          h('button', {
            key: 'trash',
            type: 'button',
            className: 'xsdd-btn',
            'data-ghost': 'true',
            title: t('trash.title'),
            onClick: () => setTrashOpen(true),
          }, `${t('trash.title')} · ${trashNodes.length}`),
          selection.size > 0 ? h('button', {
            key: 'bulkgroup',
            type: 'button',
            className: 'xsdd-btn',
            title: t('bulk.group.hint'),
            onClick: () => setGroupPrompt(true),
          }, `${t('bulk.group')} · ${selection.size}`) : null,
          selection.size > 0 ? h('button', {
            key: 'bulkdel',
            type: 'button',
            className: 'xsdd-btn xsdd-danger',
            onClick: () => {
              const ids = Array.from(selection);
              setSelection(new Set());
              Promise.all(ids.map((id) => postOp({ op: 'remove', id }))).then(() => {
                refresh();
                notify(`${ids.length} 个节点已移入回收站`);
              });
            },
          }, `删除选中 · ${selection.size}`) : null,
          h('button', {
            key: 'rec',
            type: 'button',
            className: 'xsdd-btn',
            'data-primary': recording ? 'true' : 'false',
            onClick: () => setRecording(!recording),
          }, recording ? `● ${t('pop.record.on')}` : `○ ${t('pop.record.off')}`),
          h('button', { key: 'refresh', type: 'button', className: 'xsdd-btn', 'data-ghost': 'true', onClick: () => refresh() }, t('work.refresh')),
          h('button', { key: 'back', type: 'button', className: 'xsdd-btn', 'data-ghost': 'true', onClick: () => selectPanel('conversation') }, t('work.back')),
        ]),
      ]);

      const empty = h('div', { key: 'empty', className: 'xsdd-blank' }, [
        h('div', { key: 'title', className: 'xsdd-blank-title' }, t('work.empty.title')),
        h('div', { key: 'body', className: 'xsdd-blank-body' }, t('work.empty.body')),
        h('button', {
          key: 'new',
          type: 'button',
          className: 'xsdd-btn',
          'data-primary': 'true',
          onClick: () => setEditor({ mode: 'create', parentId: '', kind: groupBy === 'kind' ? (scope ?? 'note') : 'note' }),
        }, `＋ ${t('work.new')}`),
      ]);

      const enterScope = (kind) => {
        setScope(kind);
        setSelectedId(null);
      };

      const scopeGroup = scope === null ? null : (kindGroups.find((group) => group.kind === scope) ?? null);

      const groupBySwitch = h('div', { key: 'groupby', className: 'xsdd-groupby' }, [
        h('button', {
          key: 'session',
          type: 'button',
          'data-on': groupBy === 'session' ? 'true' : 'false',
          title: t('group.session.hint'),
          onClick: () => { setGroupBy('session'); setScope(null); setSelectedId(null); },
        }, t('group.session')),
        h('button', {
          key: 'kind',
          type: 'button',
          'data-on': groupBy === 'kind' ? 'true' : 'false',
          title: t('group.kind.hint'),
          onClick: () => { setGroupBy('kind'); setScope(null); setSelectedId(null); },
        }, t('group.kind')),
      ]);

      const crumbs = h('div', { key: 'crumbs', className: 'xsdd-crumbs' }, [
        h('button', {
          key: 'all',
          type: 'button',
          className: 'xsdd-crumb',
          'data-active': scope === null ? 'true' : 'false',
          onClick: () => enterScope(null),
        }, `${t('scope.all')} · ${nodes.length}`),
        scope !== null ? h('span', { key: 'sep', className: 'xsdd-crumb-sep' }, '›') : null,
        scopeGroup !== null ? h('span', {
          key: 'cur',
          className: 'xsdd-crumb',
          'data-active': 'true',
          style: { background: scopeGroup.color, color: '#101014' },
        }, `${scopeGroup.label} · ${scopedNodes.length}`) : null,
        h('div', { key: 'spacer', style: { flex: 1 } }),
        groupBySwitch,
      ]);

      const body = nodes.length === 0 ? empty : h('div', {
        key: 'body',
        className: 'xsdd-body',
        ref: bodyRef,
      }, [
        view === 'net'
          ? h(DiaryBoundary, { key: 'net', label: '网状图' }, h(GraphView, {
            nodes: filtered,
            edges: visibleEdges,
            selectedId,
            onSelect: setSelectedId,
            onLink: createLink,
            onRemoveLink: removeLink,
            onRenameNode: renameNode,
            onEditNode: (node) => setEditor({ mode: 'edit', node }),
            onRemoveNode: removeNode,
            onRenameGroup: renameGroup,
            onDeleteGroup: deleteGroup,
            selection,
            onSetSelection: (ids) => setSelection(new Set(ids)),
            showGroups,
            nodeGroups,
            onRenameNodeGroup: renameNodeGroup,
            onDeleteNodeGroup: deleteNodeGroup,
            scope,
            groups: kindGroups,
            allEdges: edges,
            onEnter: enterScope,
            t,
          }))
          : h('div', { key: 'zoomwrap', className: 'xsdd-zoomwrap', style: { zoom } }, [
            view === 'tree'
              ? h(TreeView, {
                key: 'tree',
                nodes: filtered,
                edges: visibleEdges,
                selectedId,
                onSelect: setSelectedId,
                scope,
                groups: kindGroups,
                onDeleteGroup: deleteGroup,
                onEnter: enterScope,
                t,
              })
              : h(TimelineView, {
                key: 'line',
                nodes: filtered,
                edges: visibleEdges,
                zoom,
                selectedId,
                onSelect: setSelectedId,
                onLink: createLink,
                onRemoveLink: removeLink,
                scope,
                kindGroups,
                selection,
                onToggleSelect: (id) => setSelection((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                }),
                onSetSelection: (ids) => setSelection(new Set(ids)),
                onUntag: untagGroup,
                showGroups,
                nodeGroups,
                onRenameNodeGroup: renameNodeGroup,
                onDeleteNodeGroup: deleteNodeGroup,
                onEnter: enterScope,
                t,
              }),
          ]),
        h(DetailPanel, {
          key: 'detail',
          node: selectedNode,
          nodes,
          edges,
          onSelect: setSelectedId,
          onRemove: removeNode,
          onEdit: (node) => setEditor({ mode: 'edit', node }),
          onRemoveLink: removeLink,
          t,
        }),
      ]);

      return h('div', { className: 'xsdd-shell' }, [
        h('style', { key: 'css' }, CSS),
        header,
        crumbs,
        snapshot.error ? h('div', { key: 'err', className: 'xsdd-error' }, t('err.offline')) : null,
        body,
        h('div', { key: 'legend', className: 'xsdd-legend' }, KIND_ORDER.map((kind) => h('span', {
          key: kind,
          'data-off': muted.has(kind) ? 'true' : 'false',
          title: t('work.filter'),
          onClick: () => toggleKind(kind),
        }, [
          h('i', { key: 'i', style: { background: kindColor(kind) } }),
          t(`kind.${kind}`),
        ]))),
        groupPrompt ? h(RenamePopover, {
          key: 'group-prompt',
          x: Math.max(40, window.innerWidth / 2 - 160),
          y: 150,
          heading: t('bulk.group.heading').replace('{n}', String(selection.size)),
          value: '',
          t,
          onCommit: async (text) => {
            setGroupPrompt(false);
            const tag = String(text).trim();
            if (tag.length === 0) return;
            const ids = Array.from(selection);
            createNodeGroup(tag, ids);
            setSelection(new Set());
          },
          onCancel: () => setGroupPrompt(false),
        }) : null,
        trashOpen ? h('div', {
          key: 'trash',
          className: 'xsdd-modal-mask',
          onPointerDown: (event) => { if (event.target === event.currentTarget) setTrashOpen(false); },
        }, h('div', { className: 'xsdd-modal', style: { width: '600px' } }, [
          h('div', { key: 'head', className: 'xsdd-modal-head' }, [
            h('h3', { key: 't', className: 'xsdd-modal-title' }, t('trash.title')),
            h('button', { key: 'x', type: 'button', className: 'xsdd-iconbtn', onClick: () => setTrashOpen(false) }, 'Esc'),
          ]),
          h('div', { key: 'body', className: 'xsdd-trash' }, trashNodes.length === 0
            ? h('div', { key: 'empty', className: 'xsdd-trash-empty' }, t('trash.empty'))
            : trashNodes.map((node) => h('div', { key: node.id, className: 'xsdd-trash-row' }, [
              h('span', { key: 'k', className: 'xsdd-chip', style: { background: kindColor(node.kind) } }, t(`kind.${node.kind}`)),
              h('span', { key: 'title', className: 'xsdd-trash-title' }, node.title),
              h('span', { key: 'at', className: 'xsdd-trash-at' }, relativeTime(node.deletedAt, t)),
              h('button', {
                key: 'restore',
                type: 'button',
                className: 'xsdd-btn',
                onClick: () => postOp({ op: 'restore', id: node.id }).then(refresh),
              }, t('trash.restore')),
              h('button', {
                key: 'purge',
                type: 'button',
                className: 'xsdd-btn xsdd-danger',
                onClick: () => postOp({ op: 'purge', id: node.id }).then(refresh),
              }, t('trash.purge')),
            ]))),
        ])) : null,
        editor ? h(NodeEditor, {
          key: 'editor',
          mode: editor.mode,
          node: editor.node ?? null,
          nodes,
          initialParent: editor.parentId ?? '',
          initialKind: editor.kind ?? 'note',
          t,
          onClose: () => setEditor(null),
          onSave: saveNode,
          onRemove: removeNode,
        }) : null,
        toast.length > 0 ? h('div', { key: 'toast', className: 'xsdd-toast' }, toast) : null,
      ]);
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'xs-dev-diary: dictionaries');
        const t = ctx.locale.bind(NS);
        const onWindowError = (event) => {
          try {
            postOp({
              op: 'log',
              message: `window.error: ${String(event && event.message)}`,
              stack: String((event && event.error && event.error.stack) || '').slice(0, 4000),
            });
          } catch { /* ignore */ }
        };
        const onRejection = (event) => {
          try {
            const reason = event && event.reason;
            postOp({
              op: 'log',
              message: `unhandledrejection: ${String(reason && reason.message ? reason.message : reason)}`,
              stack: String((reason && reason.stack) || '').slice(0, 4000),
            });
          } catch { /* ignore */ }
        };
        window.addEventListener('error', onWindowError);
        window.addEventListener('unhandledrejection', onRejection);

        const { store, refresh } = createDiaryStore();
        refresh();
        const bump = () => { refresh(); };
        window.addEventListener('focus', bump);
        document.addEventListener('visibilitychange', bump);
        const timer = window.setInterval(() => { refresh(); }, 5000);
        const warmup = window.setTimeout(() => { refresh(); }, 1200);
        ctx.effect(() => () => {
          window.clearInterval(timer);
          window.clearTimeout(warmup);
          window.removeEventListener('focus', bump);
          window.removeEventListener('error', onWindowError);
          window.removeEventListener('unhandledrejection', onRejection);
          document.removeEventListener('visibilitychange', bump);
        }, 'xs-dev-diary: poll');
        ctx.effect(() => () => undefined, 'xs-dev-diary: dispose');

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'xs-dev-diary-pod',
          order: 40,
          locale: NS,
          label: () => t('capsule.label'),
        }, (slotProps) => h(CapsuleButton, {
          ...slotProps,
          store,
          refresh,
          t,
          selectPanel: (id) => { ctx.layout.selectPanel(id); },
        })), 'xs-dev-diary: frame capsule');

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 18,
          locale: NS,
          label: () => t('work.title'),
        }, DiaryGlyph), 'xs-dev-diary: sidebar entry');

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            store,
            refresh,
            t,
            selectPanel: (id) => { ctx.layout.selectPanel(id); },
          }),
        }, (slotProps) => h(DiaryBoundary, { label: '开发者日记' }, h(WorkbenchPage, {
          ...slotProps,
          store: slotProps.store ?? store,
          refresh: slotProps.refresh ?? refresh,
          t: slotProps.t ?? t,
          selectPanel: (id) => { ctx.layout.selectPanel(id); },
        }))), 'xs-dev-diary: workbench panel');
      },
    };
  },
});
