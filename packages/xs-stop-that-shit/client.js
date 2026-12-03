window.__ModuleLoader__.load({
  id: 'xs-stop-that-shit',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'xsStopThatShit';
    const PANEL_ID = 'xs-sts';
    const SETTINGS_ID = 'xs-stop-that-shit';

    const zh = {
      'title': 'STOP THAT SHIT',
      'subtitle': '把活干完，把多余的停下。守卫开着的时候，越界的工具调用会被当场拦下。',
      'switch.label': '守卫',
      'switch.on': '已启用',
      'switch.off': '已关闭',
      'mode.label': '模式',
      'mode.block': '拦截（拦住并说明理由）',
      'mode.audit': '仅审计（记录但放行）',
      'readonly.label': '全局只读',
      'readonly.hint': '打开后所有写文件与写命令都会被拒。',
      'repeat.label': '同参重复上限',
      'repeat.hint': '同一个工具用完全相同的参数调用超过这个次数就拦下。0 = 关闭。',
      'rules.title': '判定顺序',
      'rules.body': '1 当前要交付什么 → 2 已有能力够用吗 → 3 还剩什么具体缺口 → 4 这层防御起什么作用 → 5 结果验证完成了吗',
      'shit.title': '四种 SHIT',
      'shit.s': 'S 范围膨胀 — 修一个问题顺手重构无关模块。必要调用方与测试要做完，没用的扩展停下。',
      'shit.h': 'H 无用防御 — 没人读取的 checksum、为想象中的未来搭的兼容层。有效的保留，有害的修好。',
      'shit.i': 'I 意图越界 — 说了只读审查就只报告问题，改文件要授权。',
      'shit.t': 'T 任务打转 — 没有新证据还反复读、测、审。能回答当前问题就结束。',
      'tool.title': '会话契约',
      'tool.body': '让模型声明这一轮的范围：stop_that_shit action="review" 只读审查，action="fix" 可改文件，action="off" 清除。',
      'state.local': '只有当前浏览器',
      'nav.label': 'STOP THAT SHIT 守卫',
      'footer.label': 'STS 守卫开关',
      'unavailable': '读不到 Host 配置：侧边栏开关这次只在本地显示。',
    };
    const en = {
      'title': 'STOP THAT SHIT',
      'subtitle': 'Finish the work. Stop the extra. While the guard is armed, out-of-scope tool calls are refused on the spot.',
      'switch.label': 'Guard',
      'switch.on': 'Armed',
      'switch.off': 'Disarmed',
      'mode.label': 'Mode',
      'mode.block': 'Block (refuse with a reason)',
      'mode.audit': 'Audit only (record and allow)',
      'readonly.label': 'Global read-only',
      'readonly.hint': 'While on, every file write and writing shell command is refused.',
      'repeat.label': 'Identical-call limit',
      'repeat.hint': 'Refuse a tool called with exactly the same arguments beyond this count. 0 disables it.',
      'rules.title': 'Judgment order',
      'rules.body': '1 What must be delivered → 2 Is existing capability enough → 3 What concrete gap remains → 4 What does this defense do → 5 Is the result verified',
      'shit.title': 'The four SHIT',
      'shit.s': 'S Scope creep — fixing one bug by refactoring unrelated modules. Necessary callers and tests are required; the rest stops.',
      'shit.h': 'H Useless hardening — checksums nobody reads, compatibility layers for an imagined future. Keep what works, fix what harms.',
      'shit.i': 'I Intent violation — a read-only review reports problems; editing files needs authorization.',
      'shit.t': 'T Task thrashing — re-reading, re-testing, re-reviewing without new evidence. Stop when the question is answered.',
      'tool.title': 'Session contract',
      'tool.body': 'Let the model declare this turn: stop_that_shit action="review" for read-only, action="fix" to allow edits, action="off" to clear.',
      'state.local': 'This browser only',
      'nav.label': 'STOP THAT SHIT guard',
      'footer.label': 'STS guard switch',
      'unavailable': 'Host settings are unreachable; this switch is local-only for now.',
    };

    const CSS = [
      '.xs-sts-page{display:flex;flex-direction:column;gap:20px;padding:28px 32px 44px;height:100%;overflow:auto;box-sizing:border-box;color:var(--dsw-alias-label-primary);}',
      '.xs-sts-head{display:flex;flex-direction:column;gap:8px;}',
      '.xs-sts-eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--dsw-alias-state-error-primary);font-weight:600;}',
      '.xs-sts-title{font-size:20px;font-weight:600;line-height:1.3;margin:0;}',
      '.xs-sts-sub{font-size:13px;line-height:1.65;color:var(--dsw-alias-label-secondary);margin:0;max-width:64ch;}',
      '.xs-sts-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;}',
      '.xs-sts-card{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;}',
      '.xs-sts-card h3{font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);margin:0;font-weight:600;}',
      '.xs-sts-card p{font-size:13px;line-height:1.65;margin:0;color:var(--dsw-alias-label-primary);}',
      '.xs-sts-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;}',
      '.xs-sts-switch{display:inline-flex;align-items:center;gap:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:999px;padding:8px 16px 8px 10px;cursor:pointer;color:inherit;font:inherit;font-size:14px;transition:border-color .15s ease,background .15s ease;}',
      '.xs-sts-switch[aria-checked="true"]{border-color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));}',
      '.xs-sts-track{position:relative;width:38px;height:20px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);transition:background .15s ease;flex:none;}',
      '.xs-sts-switch[aria-checked="true"] .xs-sts-track{background:var(--dsw-alias-state-error-primary);}',
      '.xs-sts-thumb{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-bg-base);transition:transform .15s ease;}',
      '.xs-sts-switch[aria-checked="true"] .xs-sts-thumb{transform:translateX(18px);}',
      '.xs-sts-state{font-size:12px;color:var(--dsw-alias-label-secondary);}',
      '.xs-sts-pill{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;}',
      '.xs-sts-pill[data-on="true"]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);}',
      '.xs-sts-small{font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.6;}',
      '.xs-sts-footer-toggle{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:8px;padding:6px 10px;font:inherit;font-size:12px;cursor:pointer;transition:color .15s ease,border-color .15s ease;}',
      '.xs-sts-footer-toggle:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2);}',
      '.xs-sts-footer-toggle[data-armed="true"]{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);}',
      '.xs-sts-shield{display:inline-flex;align-items:center;justify-content:center;flex:none;}',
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

    function Shield(props) {
      const size = props.size || 18;
      const armed = props.armed === true;
      const marked = props.marker !== false;
      const svgProps = {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        'aria-hidden': 'true',
        style: {
          display: 'block',
          color: armed ? 'var(--dsw-alias-state-error-primary)' : 'currentColor',
          pointerEvents: 'none',
        },
      };
      if (marked) svgProps['data-xs-sts-glyph'] = '1';
      return h('svg', svgProps, [
        h('path', {
          key: 'shield',
          d: 'M12 2.8l7 2.6v6.1c0 4.7-3 7.9-7 9.6-4-1.7-7-4.9-7-9.6V5.4z',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinejoin: 'round',
        }),
        armed
          ? h('path', {
            key: 'bar',
            d: 'M8.6 12h6.8',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2.4,
            strokeLinecap: 'round',
          })
          : h('path', {
            key: 'check',
            d: 'M8.8 12.2l2.3 2.3 4.1-4.6',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 1.8,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          }),
      ]);
    }

    function StopThatShitPage(props) {
      const state = useStore(props.stateStore);
      const t = props.t;
      const armed = state.armed === true;
      const mode = state.mode === 'audit' ? 'audit' : 'block';

      const head = h('div', { key: 'head', className: 'xs-sts-head' }, [
        h('span', { key: 'eyebrow', className: 'xs-sts-eyebrow' }, 'STOP THAT SHIT'),
        h('h1', { key: 'title', className: 'xs-sts-title' }, t('title')),
        h('p', { key: 'sub', className: 'xs-sts-sub' }, t('subtitle')),
      ]);

      const master = h('div', { key: 'master', className: 'xs-sts-card' }, [
        h('h3', { key: 'h' }, t('switch.label')),
        h('div', { key: 'row', className: 'xs-sts-row' }, [
          h('button', {
            key: 'sw',
            type: 'button',
            role: 'switch',
            'aria-checked': armed,
            className: 'xs-sts-switch',
            onClick: () => { props.write({ armed: !armed }); },
          }, [
            h('span', { key: 'track', className: 'xs-sts-track' }, h('span', { className: 'xs-sts-thumb' })),
            h('span', { key: 'label' }, armed ? t('switch.on') : t('switch.off')),
          ]),
          state.ready === true ? null : h('span', { key: 'local', className: 'xs-sts-state' }, t('unavailable')),
        ]),
      ]);

      const modeCard = h('div', { key: 'mode', className: 'xs-sts-card' }, [
        h('h3', { key: 'h' }, t('mode.label')),
        h('div', { key: 'row', className: 'xs-sts-row' }, [
          h('button', {
            key: 'block',
            type: 'button',
            className: 'xs-sts-pill',
            'data-on': mode === 'block' ? 'true' : 'false',
            onClick: () => { props.write({ mode: 'block' }); },
          }, t('mode.block')),
          h('button', {
            key: 'audit',
            type: 'button',
            className: 'xs-sts-pill',
            'data-on': mode === 'audit' ? 'true' : 'false',
            onClick: () => { props.write({ mode: 'audit' }); },
          }, t('mode.audit')),
        ]),
      ]);

      const readOnlyCard = h('div', { key: 'ro', className: 'xs-sts-card' }, [
        h('h3', { key: 'h' }, t('readonly.label')),
        h('div', { key: 'row', className: 'xs-sts-row' }, [
          h('button', {
            key: 'sw',
            type: 'button',
            role: 'switch',
            'aria-checked': state.readOnly === true,
            className: 'xs-sts-switch',
            onClick: () => { props.write({ readOnly: state.readOnly !== true }); },
          }, [
            h('span', { key: 'track', className: 'xs-sts-track' }, h('span', { className: 'xs-sts-thumb' })),
            h('span', { key: 'label' }, state.readOnly === true ? t('switch.on') : t('switch.off')),
          ]),
        ]),
        h('p', { key: 'hint', className: 'xs-sts-small' }, t('readonly.hint')),
      ]);

      const repeatCard = h('div', { key: 'rep', className: 'xs-sts-card' }, [
        h('h3', { key: 'h' }, t('repeat.label')),
        h('div', { key: 'row', className: 'xs-sts-row' }, [0, 1, 2, 3, 5, 8].map((n) => h('button', {
          key: `n${n}`,
          type: 'button',
          className: 'xs-sts-pill',
          'data-on': Number(state.repeatLimit) === n ? 'true' : 'false',
          onClick: () => { props.write({ repeatLimit: n }); },
        }, String(n)))),
        h('p', { key: 'hint', className: 'xs-sts-small' }, t('repeat.hint')),
      ]);

      const rules = h('div', { key: 'rules', className: 'xs-sts-card' }, [
        h('h3', { key: 'h' }, t('rules.title')),
        h('p', { key: 'b' }, t('rules.body')),
      ]);

      const shit = h('div', { key: 'shit', className: 'xs-sts-grid' }, [
        h('div', { key: 's', className: 'xs-sts-card' }, [h('h3', { key: 'h' }, 'S'), h('p', { key: 'p' }, t('shit.s'))]),
        h('div', { key: 'h', className: 'xs-sts-card' }, [h('h3', { key: 'h' }, 'H'), h('p', { key: 'p' }, t('shit.h'))]),
        h('div', { key: 'i', className: 'xs-sts-card' }, [h('h3', { key: 'h' }, 'I'), h('p', { key: 'p' }, t('shit.i'))]),
        h('div', { key: 't', className: 'xs-sts-card' }, [h('h3', { key: 'h' }, 'T'), h('p', { key: 'p' }, t('shit.t'))]),
      ]);

      const tool = h('div', { key: 'tool', className: 'xs-sts-card' }, [
        h('h3', { key: 'h' }, t('tool.title')),
        h('p', { key: 'b' }, t('tool.body')),
      ]);

      return h('div', { className: 'xs-sts-page' }, [
        h('style', { key: 'css' }, CSS),
        head,
        h('div', { key: 'grid', className: 'xs-sts-grid' }, [master, modeCard, readOnlyCard, repeatCard]),
        rules,
        shit,
        tool,
      ]);
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.settings'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'xs-stop-that-shit: dictionaries');
        const t = ctx.locale.bind(NS);

        const stateStore = makeStore({
          armed: false,
          mode: 'block',
          readOnly: false,
          repeatLimit: 3,
          ready: false,
        });

        const matchesEntry = (entry) => {
          const ns = String(entry?.ns ?? '');
          if (ns === SETTINGS_ID) return true;
          if (ns.endsWith(`:${SETTINGS_ID}`)) return true;
          return String(entry?.id ?? '') === SETTINGS_ID || String(entry?.patchId ?? '') === SETTINGS_ID;
        };

        const getRemote = () => {
          try {
            const direct = ctx.get('remote.settings');
            if (direct !== undefined && direct !== null) return direct;
          } catch { /* fall through */ }
          try {
            const gateway = ctx.get('remote');
            return gateway?.settings ?? undefined;
          } catch {
            return undefined;
          }
        };

        const readState = async () => {
          const remote = getRemote();
          if (remote === undefined || remote === null) return;
          try {
            const response = await remote.describe();
            if (response === null || response === undefined || response.ok !== true || !Array.isArray(response.value)) return;
            const mine = response.value.find(matchesEntry);
            if (mine === undefined) return;
            const value = mine.value !== null && typeof mine.value === 'object' ? mine.value : {};
            stateStore.set({
              armed: value.armed === true,
              mode: typeof value.mode === 'string' ? value.mode : 'block',
              readOnly: value.readOnly === true,
              repeatLimit: typeof value.repeatLimit === 'number' ? value.repeatLimit : 3,
              ready: true,
            });
          } catch {
            /* keep the previous snapshot */
          }
        };

        const write = async (patch) => {
          const current = stateStore.get();
          const optimistic = {
            armed: typeof patch.armed === 'boolean' ? patch.armed : current.armed,
            mode: typeof patch.mode === 'string' ? patch.mode : current.mode,
            readOnly: typeof patch.readOnly === 'boolean' ? patch.readOnly : current.readOnly,
            repeatLimit: typeof patch.repeatLimit === 'number' ? patch.repeatLimit : current.repeatLimit,
            ready: current.ready,
          };
          stateStore.set(optimistic);
          const remote = getRemote();
          if (remote === undefined || remote === null) return;
          try {
            const described = await remote.describe();
            if (described === null || described === undefined || described.ok !== true || !Array.isArray(described.value)) return;
            const mine = described.value.find(matchesEntry);
            if (mine === undefined) return;
            const ops = Object.keys(patch).map((key) => ({ op: 'set', path: [key], value: patch[key] }));
            const response = await remote.mutate(mine.ns, ops, mine.revision);
            if (response !== undefined && response !== null && response.ok === false) {
              stateStore.set(current);
              return;
            }
            await readState();
          } catch {
            stateStore.set(current);
          }
        };

        ctx.effect(() => {
          const disposers = [];
          try {
            disposers.push(ctx.remote.$on('settings/document-updated', () => { readState(); }));
          } catch {
            /* the forwarded event is optional */
          }
          try {
            disposers.push(ctx.on('connection/reset', () => { readState(); }));
          } catch {
            /* connection events are optional */
          }
          readState();
          return () => {
            for (const dispose of disposers) {
              try { dispose(); } catch { /* already gone */ }
            }
          };
        }, 'xs-stop-that-shit: settings mirror');

        ctx.effect(() => ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 2,
          locale: NS,
          label: () => t('nav.label'),
          inject: () => ({ stateStore }),
        }, function StsPanelIcon(props) {
          const state = useStore(props.stateStore);
          return h(Shield, { size: props.size, active: props.active, armed: state.armed === true });
        })), 'xs-stop-that-shit: sidebar entry');

        ctx.effect(() => ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ stateStore, write, t }),
        }, StopThatShitPage)), 'xs-stop-that-shit: main panel');

        ctx.effect(() => ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'xs-sts-footer',
          order: 10,
          locale: NS,
          label: () => t('footer.label'),
          inject: () => ({ stateStore, write }),
        }, function StsFooter(props) {
          const state = useStore(props.stateStore);
          const armed = state.armed === true;
          return h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': armed,
            'aria-label': props.t === undefined ? 'STOP THAT SHIT' : props.t('footer.label'),
            title: armed ? 'STOP THAT SHIT: armed' : 'STOP THAT SHIT: disarmed',
            className: 'xs-sts-footer-toggle',
            'data-armed': armed ? 'true' : 'false',
            onClick: () => { props.write({ armed: !armed }); },
          }, [
            h('style', { key: 'css' }, CSS),
            h('span', { key: 'g', className: 'xs-sts-shield' }, h(Shield, { size: 14, armed, marker: false })),
            props.wide === false ? null : h('span', { key: 'l' }, 'STS'),
          ]);
        })), 'xs-stop-that-shit: footer switch');
      },
    };
  },
});
