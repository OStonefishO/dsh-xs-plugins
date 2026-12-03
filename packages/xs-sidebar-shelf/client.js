window.__ModuleLoader__.load({
  id: 'xs-sidebar-shelf',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'xsSidebarShelf';
    const SHELF_ID = 'xs-shelf';
    const MODE_KEY = 'xs-sidebar-shelf:mode';

    const zh = {
      'title': '侧边栏收纳盒',
      'subtitle': '侧边栏里的插件入口都收在这里，点一个就打开。',
      'mode.label': '收纳模式',
      'mode.on': '已收起',
      'mode.off': '已展开',
      'mode.hint.shelf': '侧边栏只留当前面板和这个收纳盒。',
      'mode.hint.off': '侧边栏恢复显示全部插件入口。',
      'grid.label': '全部面板',
      'count': '共 {n} 个入口',
      'current': '当前',
      'back': '返回对话',
      'empty': '还没有任何插件往侧边栏注册入口。',
      'nav.label': '侧边栏收纳盒',
    };
    const en = {
      'title': 'Sidebar shelf',
      'subtitle': 'Every sidebar panel entry lives here; pick one to open it.',
      'mode.label': 'Shelf mode',
      'mode.on': 'Collected',
      'mode.off': 'Expanded',
      'mode.hint.shelf': 'The sidebar keeps only the active panel and this shelf.',
      'mode.hint.off': 'The sidebar shows every plugin entry again.',
      'grid.label': 'All panels',
      'count': '{n} entries',
      'current': 'Current',
      'back': 'Back to conversation',
      'empty': 'No plugin has registered a sidebar entry yet.',
      'nav.label': 'Sidebar shelf',
    };

    const CSS = [
      '.xs-shelf-page{display:flex;flex-direction:column;gap:18px;padding:28px 32px 40px;height:100%;overflow:auto;box-sizing:border-box;color:var(--dsw-alias-label-primary);}',
      '.xs-shelf-head{display:flex;align-items:flex-start;gap:16px;justify-content:space-between;flex-wrap:wrap;}',
      '.xs-shelf-title{font-size:20px;font-weight:600;line-height:1.3;margin:0;}',
      '.xs-shelf-sub{font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary);margin:6px 0 0;}',
      '.xs-shelf-tools{display:flex;align-items:center;gap:10px;}',
      '.xs-shelf-switch{display:inline-flex;align-items:center;gap:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:999px;padding:6px 12px 6px 8px;cursor:pointer;color:inherit;font:inherit;font-size:13px;transition:border-color .15s ease,background .15s ease;}',
      '.xs-shelf-switch:hover{border-color:var(--dsw-alias-border-l2);}',
      '.xs-shelf-switch[aria-checked="true"]{border-color:var(--dsw-alias-brand-primary);}',
      '.xs-shelf-track{position:relative;width:34px;height:18px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);transition:background .15s ease;flex:none;}',
      '.xs-shelf-switch[aria-checked="true"] .xs-shelf-track{background:var(--dsw-alias-brand-primary);}',
      '.xs-shelf-thumb{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-bg-base);transition:transform .15s ease;}',
      '.xs-shelf-switch[aria-checked="true"] .xs-shelf-thumb{transform:translateX(16px);}',
      '.xs-shelf-hint{font-size:12px;color:var(--dsw-alias-label-secondary);}',
      '.xs-shelf-back{border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:8px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer;}',
      '.xs-shelf-back:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.xs-shelf-section{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:0;display:flex;gap:10px;align-items:baseline;}',
      '.xs-shelf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;}',
      '.xs-shelf-card{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:12px;color:inherit;font:inherit;font-size:14px;text-align:left;cursor:pointer;transition:border-color .15s ease,transform .15s ease;}',
      '.xs-shelf-card:hover{border-color:var(--dsw-alias-border-l2);transform:translateY(-1px);}',
      '.xs-shelf-card[data-current="true"]{border-color:var(--dsw-alias-brand-primary);}',
      '.xs-shelf-glyph{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;flex:none;color:var(--dsw-alias-label-secondary);}',
      '.xs-shelf-card[data-current="true"] .xs-shelf-glyph{color:var(--dsw-alias-brand-primary);}',
      '.xs-shelf-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.xs-shelf-tag{font-size:11px;color:var(--dsw-alias-brand-primary);flex:none;}',
      '.xs-shelf-empty{font-size:13px;color:var(--dsw-alias-label-secondary);}',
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

    function resolveLabel(label, fallback) {
      if (typeof label === 'function') {
        try { return String(label()); } catch { return fallback; }
      }
      if (typeof label === 'string' && label.length > 0) return label;
      return fallback;
    }

    function readMode() {
      try {
        const raw = window.localStorage.getItem(MODE_KEY);
        return raw === 'off' ? 'off' : 'shelf';
      } catch {
        return 'shelf';
      }
    }

    function writeMode(mode) {
      try { window.localStorage.setItem(MODE_KEY, mode); } catch { /* storage unavailable: keep in memory */ }
    }

    function ShelfIcon(props) {
      const size = props.size || 18;
      const active = props.active === true;
      const marked = props.marker !== false;
      const svgProps = {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        'aria-hidden': 'true',
        style: {
          display: 'block',
          color: active ? 'var(--dsw-alias-brand-primary)' : 'currentColor',
          pointerEvents: 'none',
        },
      };
      if (marked) svgProps['data-xs-shelf-glyph'] = '1';
      return h('svg', svgProps, [
        h('path', {
          key: 'lines',
          d: 'M4 6.5h16M4 11h7M4 15.5h7',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
        }),
        h('rect', {
          key: 'box',
          x: 13.2, y: 10.4, width: 6.8, height: 7.2, rx: 1.6,
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        }),
        h('path', {
          key: 'handle',
          d: 'M15.2 13.4h2.8',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round',
        }),
      ]);
    }

    const noPanelInfo = () => undefined;

    function ShelfPage(props) {
      const entries = useStore(props.entriesStore);
      const mode = useStore(props.modeStore);
      const t = props.t;
      const readPanelInfo = props.usePanelInfo === undefined ? noPanelInfo : props.usePanelInfo;
      const activeId = readPanelInfo((info) => info.activePanelId);
      const shelfOn = mode === 'shelf';

      const head = h('div', { key: 'head', className: 'xs-shelf-head' }, [
        h('div', { key: 'text' }, [
          h('h1', { key: 'h1', className: 'xs-shelf-title' }, t('title')),
          h('p', { key: 'sub', className: 'xs-shelf-sub' }, t('subtitle')),
        ]),
        h('div', { key: 'tools', className: 'xs-shelf-tools' }, [
          h('button', {
            key: 'switch',
            type: 'button',
            role: 'switch',
            'aria-checked': shelfOn,
            className: 'xs-shelf-switch',
            title: t('mode.label'),
            onClick: () => { props.setMode(shelfOn ? 'off' : 'shelf'); },
          }, [
            h('span', { key: 'track', className: 'xs-shelf-track' }, h('span', { className: 'xs-shelf-thumb' })),
            h('span', { key: 'label' }, t('mode.label')),
            h('span', { key: 'state', className: 'xs-shelf-hint' }, shelfOn ? t('mode.on') : t('mode.off')),
          ]),
          h('button', {
            key: 'back',
            type: 'button',
            className: 'xs-shelf-back',
            onClick: () => { props.selectPanel('conversation'); },
          }, t('back')),
        ]),
      ]);

      const hint = h('div', {
        key: 'hint',
        className: 'xs-shelf-hint',
      }, shelfOn ? t('mode.hint.shelf') : t('mode.hint.off'));

      const section = h('p', { key: 'section', className: 'xs-shelf-section' }, [
        h('span', { key: 'n' }, t('grid.label')),
        h('span', { key: 'c' }, t('count').replace('{n}', String(entries.length))),
      ]);

      const cards = entries.length === 0
        ? h('div', { key: 'empty', className: 'xs-shelf-empty' }, t('empty'))
        : h('div', { key: 'grid', className: 'xs-shelf-grid' }, entries.map((entry) => {
          const label = entry.label || entry.id;
          const isCurrent = entry.id === activeId;
          let glyph = null;
          if (entry.id === SHELF_ID) {
            glyph = h(ShelfIcon, { size: 20, active: isCurrent, marker: false });
          } else {
            try {
              glyph = props.renderSlot('sidebar.panellist', { size: 20, active: isCurrent }, { only: entry.id });
            } catch {
              glyph = null;
            }
          }
          return h('button', {
            key: entry.id,
            type: 'button',
            className: 'xs-shelf-card',
            'data-current': isCurrent ? 'true' : 'false',
            title: label,
            onClick: () => { props.selectPanel(entry.id); },
          }, [
            h('span', { key: 'glyph', className: 'xs-shelf-glyph' }, glyph),
            h('span', { key: 'name', className: 'xs-shelf-name' }, label),
            isCurrent ? h('span', { key: 'tag', className: 'xs-shelf-tag' }, t('current')) : null,
          ]);
        }));

      return h('div', { className: 'xs-shelf-page' }, [
        h('style', { key: 'css' }, CSS),
        head,
        hint,
        section,
        cards,
      ]);
    }

    function createCollapser(modeStore) {
      let observer;
      let frame;
      let disposed = false;

      const restore = (node) => {
        if (node.dataset.xsShelfHidden !== '1') return;
        node.style.removeProperty('display');
        delete node.dataset.xsShelfHidden;
      };

      const hide = (node) => {
        if (node.dataset.xsShelfHidden === '1') return;
        node.dataset.xsShelfHidden = '1';
        node.style.setProperty('display', 'none', 'important');
      };

      const apply = () => {
        frame = undefined;
        if (disposed) return;
        const glyph = document.querySelector('[data-xs-shelf-glyph]');
        if (!glyph) return;
        const nav = glyph.closest('nav');
        if (!nav) return;
        const shelfOn = modeStore.get() === 'shelf';
        for (const child of Array.from(nav.children)) {
          if (child.nodeType !== 1) continue;
          const mine = child === glyph || child.contains(glyph);
          const active = child.getAttribute('aria-current') === 'page';
          if (!shelfOn || mine || active) restore(child);
          else hide(child);
        }
      };

      const schedule = () => {
        if (disposed || frame !== undefined) return;
        frame = window.requestAnimationFrame(apply);
      };

      return {
        start() {
          disposed = false;
          if (document.body === undefined || document.body === null) return () => {};
          apply();
          observer = new MutationObserver(schedule);
          observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['aria-current'],
          });
          schedule();
          window.setTimeout(schedule, 120);
          window.setTimeout(schedule, 600);
          return () => {
            disposed = true;
            if (frame !== undefined) window.cancelAnimationFrame(frame);
            frame = undefined;
            if (observer !== undefined) observer.disconnect();
            observer = undefined;
            for (const node of Array.from(document.querySelectorAll('[data-xs-shelf-hidden="1"]'))) restore(node);
          };
        },
        refresh: schedule,
      };
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'xs-sidebar-shelf: dictionaries');
        const t = ctx.locale.bind(NS);

        const entriesStore = makeStore([]);
        const modeStore = makeStore(readMode());

        const syncEntries = () => {
          const next = ctx.slots.entriesOfSlot('sidebar.panellist')
            .map(({ options }) => ({
              id: options.id,
              order: options.order ?? 0,
              label: resolveLabel(options.label, options.id),
            }))
            .sort((a, b) => (a.order - b.order) || a.id.localeCompare(b.id));
          entriesStore.set(next);
        };

        ctx.effect(() => ctx.slots.subscribe('sidebar.panellist', syncEntries), 'xs-sidebar-shelf: panel entries');
        ctx.effect(() => ctx.locale.subscribe(syncEntries), 'xs-sidebar-shelf: panel labels');
        syncEntries();

        const collapser = createCollapser(modeStore);

        const setMode = (mode) => {
          const next = mode === 'off' ? 'off' : 'shelf';
          writeMode(next);
          modeStore.set(next);
          collapser.refresh();
        };

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: SHELF_ID,
          order: 1,
          locale: NS,
          label: () => t('nav.label'),
        }, ShelfIcon)), 'xs-sidebar-shelf: sidebar entry');

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: SHELF_ID,
          locale: NS,
          inject: () => ({
            entriesStore,
            modeStore,
            setMode,
            selectPanel: (id) => { ctx.layout.selectPanel(id); },
            t,
          }),
        }, ShelfPage)), 'xs-sidebar-shelf: main panel');

        ctx.effect(() => collapser.start(), 'xs-sidebar-shelf: sidebar collapse');
        ctx.effect(() => modeStore.subscribe(() => { collapser.refresh(); }), 'xs-sidebar-shelf: mode subscription');
      },
    };
  },
});
