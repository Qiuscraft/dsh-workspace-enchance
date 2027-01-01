// dsh-workspace-enchance: a Recent view beside the built-in workspace browser.
//
// The sidebar browsing region is a single slot owned by ui-workspace. This
// plugin wraps that occupant at a lower priority, keeps it intact for the
// Workspaces view, and adds a Recent view in the same scroll region. No main
// panel, no DOM scanning, and no persisted session data.

window.__ModuleLoader__.load({
  id: 'dsh-workspace-enchance',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'workspaceEnhance';
    const VIEW_KEY = 'dsh-workspace-enchance:sidebar-view';
    const DAY_MS = 24 * 60 * 60 * 1000;

    const zh = {
      'tabs.label': '会话视图',
      'tabs.recent': '最近',
      'tabs.workspaces': '工作区',
      'section.attention': '需要处理',
      'section.recent': '24 小时内',
      'badge': '{count} 个会话需要处理',
      'loading': '正在加载会话…',
      'empty.title': '最近没有需要关注的会话',
      'empty.body': '未读、执行中和 24 小时内聊过的会话会显示在这里。',
      'status.running': '执行中',
      'status.unread': '未读',
      'status.failed': '未读 · 失败',
      'status.approval': '等待审批',
      'status.planReview': '计划待确认',
      'status.question': '等待回答',
      'status.pending': '等待你处理',
      'time.justNow': '刚刚',
      'time.minutesAgo': '{count} 分钟前',
      'time.hoursAgo': '{count} 小时前',
      'time.daysAgo': '{count} 天前',
      'workspace.ungrouped': '未分组',
      'untitled': '未命名',
    };

    const en = {
      'tabs.label': 'Session view',
      'tabs.recent': 'Recent',
      'tabs.workspaces': 'Workspaces',
      'section.attention': 'Needs attention',
      'section.recent': 'Last 24 hours',
      'badge': '{count} sessions need attention',
      'loading': 'Loading sessions…',
      'empty.title': 'Nothing needs attention right now',
      'empty.body': 'Unread, running, and sessions active in the last 24 hours appear here.',
      'status.running': 'Running',
      'status.unread': 'Unread',
      'status.failed': 'Unread · failed',
      'status.approval': 'Waiting for approval',
      'status.planReview': 'Plan awaiting review',
      'status.question': 'Waiting for answer',
      'status.pending': 'Waiting for you',
      'time.justNow': 'just now',
      'time.minutesAgo': '{count} min ago',
      'time.hoursAgo': '{count} hr ago',
      'time.daysAgo': '{count} d ago',
      'workspace.ungrouped': 'Ungrouped',
      'untitled': 'Untitled',
    };

    const CSS = `
.dsh-recent-shell {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}
.dsh-recent-tabs {
  display: flex;
  flex: none;
  gap: 2px;
  box-sizing: border-box;
  margin: 0 8px 6px;
  padding: 2px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
}
.dsh-recent-tab {
  display: inline-flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 28px;
  min-width: 0;
  margin: 0;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-recent-tab:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-recent-tab[aria-selected="true"] {
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.dsh-recent-tab:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsh-recent-tabcount {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
  color: var(--dsw-alias-brand-primary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 17px;
}
.dsh-recent-tabpanel {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.dsh-recent-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  outline: none;
}
.dsh-recent-scroll:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsh-recent-original {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}
.dsh-recent-original > * {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
}
.dsh-recent-scontent {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 100%;
  padding: 2px 8px 16px;
}
.dsh-recent-scontent-state {
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
}
.dsh-recent-group + .dsh-recent-group {
  margin-top: 10px;
}
.dsh-recent-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-sizing: border-box;
  min-height: 26px;
  padding: 4px 6px 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-recent-group-count {
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}
.dsh-recent-rowlist {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-recent-srow {
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-recent-srow:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
}
.dsh-recent-srow:active {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-recent-srow:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsh-recent-sicon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  color: var(--dsw-alias-state-idle-primary);
}
.dsh-recent-sicon.running,
.dsh-recent-sicon.unread,
.dsh-recent-sstatus.running,
.dsh-recent-sstatus.unread {
  color: var(--dsw-alias-brand-primary);
}
.dsh-recent-sicon.pending,
.dsh-recent-sstatus.pending {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-recent-sicon.error,
.dsh-recent-sstatus.error {
  color: var(--dsw-alias-state-error-primary);
}
.dsh-recent-sdot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.dsh-recent-sspinner {
  box-sizing: border-box;
  width: 12px;
  height: 12px;
  border: 1.5px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: dsh-recent-spin 0.9s linear infinite;
}
@keyframes dsh-recent-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-recent-sspinner { animation: none; }
}
.dsh-recent-smain {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.dsh-recent-stitle {
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 19px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-recent-smeta {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}
.dsh-recent-sws {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-recent-sstatus {
  flex: none;
}
.dsh-recent-dotsep {
  flex: none;
  opacity: 0.65;
}
.dsh-recent-smeta time {
  flex: none;
}
.dsh-recent-sstate {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 24px 12px;
  color: var(--dsw-alias-label-secondary);
  text-align: center;
}
.dsh-recent-sstate-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-bottom: 2px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 9%, transparent);
}
.dsh-recent-sstate strong {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
}
.dsh-recent-sstate p {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}
`;

    function baseName(path) {
      if (typeof path !== 'string') return '';
      const trimmed = path.replace(/[\\/]+$/, '');
      const parts = trimmed.split(/[\\/]/);
      return parts[parts.length - 1] || '';
    }

    function pendingKey(status) {
      const raw = status && status.pendingInteraction;
      const kind = raw && typeof raw === 'object' ? raw.kind : raw;
      switch (kind) {
        case 'approval': return 'approval';
        case 'plan-review': return 'plan-review';
        case 'question': return 'question';
        case undefined:
        case null:
        case '': return null;
        default: return 'other';
      }
    }

    function pendingLabelKey(key) {
      switch (key) {
        case 'approval': return 'status.approval';
        case 'plan-review': return 'status.planReview';
        case 'question': return 'status.question';
        default: return 'status.pending';
      }
    }

    function pendingRank(key) {
      switch (key) {
        case 'approval': return 0;
        case 'plan-review': return 1;
        case 'question': return 2;
        default: return 3;
      }
    }

    // Build the cross-workspace rows from shared snapshots. Hidden rows follow
    // the same rules as the built-in Workspace browser: no subagent/side rows,
    // no archived rows, and no blank rows unless they carry real activity.
    function collect(list, workspaces, statuses, now) {
      const titles = new Map();
      for (const workspace of workspaces.items) {
        const label = typeof workspace.title === 'string' && workspace.title.trim()
          ? workspace.title.trim()
          : baseName(workspace.path);
        for (const sessionId of workspace.sessionIds) {
          if (!titles.has(sessionId)) titles.set(sessionId, label);
        }
      }
      const archived = new Set(workspaces.archivedSessionIds);
      const cutoff = now - DAY_MS;
      const entries = [];
      for (const sessionId of list.ids) {
        const row = list.byId[sessionId];
        if (!row) continue;
        if (row.blank) continue;
        if (row.origin === 'subagent' || row.origin === 'side') continue;
        if (archived.has(sessionId)) continue;
        const status = statuses.get(sessionId);
        const running = row.running === true || status?.running === true;
        const unread = status?.completionUnread === true;
        const pending = pendingKey(status);
        const attention = Boolean(pending) || running || unread;
        const recent = row.updatedAt >= cutoff;
        if (!attention && !recent) continue;
        entries.push({
          id: sessionId,
          title: row.displayTitle || row.title || '',
          workspace: titles.get(sessionId) || baseName(row.cwd),
          updatedAt: row.updatedAt || 0,
          running,
          unread,
          failed: status?.completionFailed === true,
          pending,
          pendingLabelKey: pending ? pendingLabelKey(pending) : null,
          attention,
        });
      }
      const byPriority = (a, b) => {
        if (a.pending || b.pending) {
          if (Boolean(a.pending) !== Boolean(b.pending)) return a.pending ? -1 : 1;
          const pa = pendingRank(a.pending);
          const pb = pendingRank(b.pending);
          if (pa !== pb) return pa - pb;
        }
        if (a.running !== b.running) return a.running ? -1 : 1;
        if (a.unread !== b.unread) return a.unread ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      };
      const attentionRows = entries.filter(entry => entry.attention).sort(byPriority);
      const recentRows = entries
        .filter(entry => !entry.attention)
        .sort((a, b) => b.updatedAt - a.updatedAt);
      return { attention: attentionRows, recent: recentRows };
    }

    function relativeTime(now, then, t) {
      const diff = Math.max(0, now - then);
      if (diff < 60 * 1000) return t('time.justNow');
      if (diff < 60 * 60 * 1000) return t('time.minutesAgo', { count: Math.floor(diff / (60 * 1000)) });
      if (diff < DAY_MS) return t('time.hoursAgo', { count: Math.floor(diff / (60 * 60 * 1000)) });
      return t('time.daysAgo', { count: Math.floor(diff / DAY_MS) });
    }

    function signalKind(entry) {
      if (entry.pending) return 'pending';
      if (entry.running) return 'running';
      if (entry.unread) return entry.failed ? 'error' : 'unread';
      return 'idle';
    }

    function statusText(entry, t) {
      if (entry.pending) return t(entry.pendingLabelKey);
      if (entry.running) return t('status.running');
      if (entry.unread) return t(entry.failed ? 'status.failed' : 'status.unread');
      return '';
    }

    function readView() {
      try {
        return window.localStorage.getItem(VIEW_KEY) === 'workspaces' ? 'workspaces' : 'recent';
      } catch {
        return 'recent';
      }
    }

    function writeView(view) {
      try {
        window.localStorage.setItem(VIEW_KEY, view);
      } catch {
        // Storage may be unavailable (private mode); the current view still works.
      }
    }

    function ClockGlyph({ size }) {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('circle', { cx: 12, cy: 12, r: 8.5 }),
      h('path', { d: 'M12 7.6V12l3 1.8' }));
    }

    function Signal({ entry }) {
      const kind = signalKind(entry);
      if (kind === 'running') {
        return h('span', { className: 'dsh-recent-sspinner', 'aria-hidden': true });
      }
      if (kind === 'unread' || kind === 'error') {
        return h('span', { className: 'dsh-recent-sdot', 'aria-hidden': true });
      }
      if (kind === 'pending') {
        return h('svg', {
          viewBox: '0 0 24 24',
          width: 15,
          height: 15,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
        },
        h('circle', { cx: 12, cy: 12, r: 9 }),
        h('path', { d: 'M12 7.8v5' }),
        h('path', { d: 'M12 16.2h.01' }));
      }
      return h(ClockGlyph, { size: 15 });
    }

    function RecentRow({ entry, now, t, open }) {
      const workspace = entry.workspace || t('workspace.ungrouped');
      const title = entry.title || t('untitled');
      const status = statusText(entry, t);
      const kind = signalKind(entry);
      return h('li', null,
        h('button', {
          type: 'button',
          className: 'dsh-recent-srow',
          onClick: () => open(entry.id),
          title,
        },
        h('span', { className: `dsh-recent-sicon ${kind}`, 'aria-hidden': true },
          h(Signal, { entry })),
        h('span', { className: 'dsh-recent-smain' },
          h('span', { className: 'dsh-recent-stitle' }, title),
          h('span', { className: 'dsh-recent-smeta' },
            h('span', { className: 'dsh-recent-sws' }, workspace),
            status && h(React.Fragment, null,
              h('span', { className: 'dsh-recent-dotsep', 'aria-hidden': true }, '·'),
              h('span', { className: `dsh-recent-sstatus ${kind}` }, status)),
            h('span', { className: 'dsh-recent-dotsep', 'aria-hidden': true }, '·'),
            h('time', { dateTime: new Date(entry.updatedAt).toISOString() },
              relativeTime(now, entry.updatedAt, t))))));
    }

    function RecentGroup({ title, rows, now, t, open }) {
      if (rows.length === 0) return null;
      return h('section', { className: 'dsh-recent-group', 'aria-label': title },
        h('div', { className: 'dsh-recent-group-head' },
          h('span', null, title),
          h('span', { className: 'dsh-recent-group-count' }, String(rows.length))),
        h('ul', { className: 'dsh-recent-rowlist' },
          rows.map(entry => h(RecentRow, { key: entry.id, entry, now, t, open }))));
    }

    function RecentList({ useSessions, useWorkspaces, useSessionStatus, open, t }) {
      const list = useSessions(state => state);
      const workspaces = useWorkspaces(state => state);
      const statuses = useSessionStatus(state => state);
      const [now, setNow] = React.useState(() => Date.now());

      React.useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(timer);
      }, []);

      const grouped = React.useMemo(
        () => collect(list, workspaces, statuses, now),
        [list, workspaces, statuses, now],
      );
      const empty = grouped.attention.length === 0 && grouped.recent.length === 0;
      if (empty) {
        return h('div', { className: 'dsh-recent-scontent dsh-recent-scontent-state' },
          list.phase === 'pending'
            ? h('div', { className: 'dsh-recent-sstate', role: 'status' }, t('loading'))
            : h('div', { className: 'dsh-recent-sstate' },
              h('span', { className: 'dsh-recent-sstate-icon' }, h(ClockGlyph, { size: 20 })),
              h('strong', null, t('empty.title')),
              h('p', null, t('empty.body'))));
      }
      return h('div', { className: 'dsh-recent-scontent' },
        h(RecentGroup, { title: t('section.attention'), rows: grouped.attention, now, t, open }),
        h(RecentGroup, { title: t('section.recent'), rows: grouped.recent, now, t, open }));
    }

    function AttentionBadge({ useSessions, useWorkspaces, useSessionStatus, t }) {
      const list = useSessions(state => state);
      const workspaces = useWorkspaces(state => state);
      const statuses = useSessionStatus(state => state);
      const count = React.useMemo(
        () => collect(list, workspaces, statuses, Date.now()).attention.length,
        [list, workspaces, statuses],
      );
      if (count === 0) return null;
      return h('span', {
        className: 'dsh-recent-tabcount',
        title: t('badge', { count }),
      }, count > 99 ? '99+' : String(count));
    }

    function makeLocale(locale) {
      return {
        subscribe: listener => locale.subscribe(listener),
        getSnapshot: () => locale.getSnapshot(),
        bind: () => locale.bind(NS),
      };
    }

    function useRecentLocale(locale) {
      React.useSyncExternalStore(locale.subscribe, locale.getSnapshot, locale.getSnapshot);
      return locale.bind();
    }

    // The wrapper keeps the shipped WorkspaceBrowser mounted for the Workspaces
    // view and calls it with the same injected props. The Recent view is a
    // compact list in the same sidebar scroller, with no standalone page.
    function makeWorkspaceSidebar(Original, locale) {
      return function WorkspaceWithRecent(props) {
        const t = useRecentLocale(locale);
        const [view, setView] = React.useState(readView);
        const { bindScrollerRef } = props.useSectionScroller();
        const recentTabRef = React.useRef(null);
        const workspacesTabRef = React.useRef(null);
        const baseId = React.useId();

        if (!props.wide) return h(Original, props);

        const selectView = (next) => {
          setView(next);
          writeView(next);
        };
        const onTabKeyDown = (event) => {
          let next;
          if (event.key === 'ArrowLeft' || event.key === 'Home') next = 'recent';
          else if (event.key === 'ArrowRight' || event.key === 'End') next = 'workspaces';
          else return;
          event.preventDefault();
          selectView(next);
          const target = next === 'recent' ? recentTabRef.current : workspacesTabRef.current;
          if (target) requestAnimationFrame(() => target.focus());
        };
        const recentPanelId = `${baseId}-panel`;
        const recentTabId = `${baseId}-recent-tab`;
        const workspacesTabId = `${baseId}-workspaces-tab`;
        const tabProps = (id, selected, ref, label) => ({
          id,
          ref,
          type: 'button',
          role: 'tab',
          className: 'dsh-recent-tab',
          'aria-selected': selected,
          'aria-controls': recentPanelId,
          tabIndex: selected ? 0 : -1,
          onClick: () => selectView(id === recentTabId ? 'recent' : 'workspaces'),
          children: label,
        });

        return h(React.Fragment, null,
          h('style', null, CSS),
          h('div', { className: 'dsh-recent-shell' },
          h('div', {
            className: 'dsh-recent-tabs',
            role: 'tablist',
            'aria-label': t('tabs.label'),
            onKeyDown: onTabKeyDown,
          },
          h('button', tabProps(recentTabId, view === 'recent', recentTabRef,
            [t('tabs.recent'), h(AttentionBadge, {
              key: 'count',
              useSessions: props.useSessions,
              useWorkspaces: props.useWorkspaces,
              useSessionStatus: props.useSessionStatus,
              t,
            })])),
          h('button', tabProps(workspacesTabId, view === 'workspaces', workspacesTabRef, t('tabs.workspaces')))),
          view === 'recent'
            ? h('div', {
              className: 'dsh-recent-scroll',
              id: recentPanelId,
              role: 'tabpanel',
              'aria-labelledby': recentTabId,
              tabIndex: 0,
              ref: bindScrollerRef,
            }, h(RecentList, {
              useSessions: props.useSessions,
              useWorkspaces: props.useWorkspaces,
              useSessionStatus: props.useSessionStatus,
              open: props.open,
              t,
            }))
            : h('div', {
              className: 'dsh-recent-original',
              id: recentPanelId,
              role: 'tabpanel',
              'aria-labelledby': workspacesTabId,
            }, h(Original, props))));
      };
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'workspace-enhance: dictionaries');
        const locale = makeLocale(ctx.locale);

        // Replace the shipped occupant's component in place so its registration
        // keeps its child-slot declarations, store, inject face, locale, and
        // renderSlot prop. The original component stays reachable for the
        // Workspaces view and is restored when this plugin unloads.
        ctx.effect(() => {
          let disposed = false;
          let unsubscribe;
          let timer;
          let originalEntry;
          let originalComponent;
          let wrapped;

          const install = () => {
            if (disposed) return;
            const original = ctx.slots.entries('sidebar.workspaces')
              .find(entry => (entry.options.priority ?? 0) === 0 && typeof entry.component === 'function');
            if (!original) return;
            if (originalEntry === original && original.component === wrapped) return;
            if (originalEntry && originalEntry !== original && originalEntry.component === wrapped) {
              originalEntry.component = originalComponent;
            }
            originalEntry = original;
            originalComponent = original.component;
            wrapped = makeWorkspaceSidebar(originalComponent, locale);
            original.component = wrapped;
          };

          unsubscribe = ctx.slots.subscribe('sidebar.workspaces', () => {
            queueMicrotask(install);
          });
          timer = setTimeout(install, 0);
          return () => {
            disposed = true;
            if (timer) clearTimeout(timer);
            if (unsubscribe) unsubscribe();
            if (originalEntry && originalEntry.component === wrapped) {
              originalEntry.component = originalComponent;
            }
          };
        }, 'workspace-enhance: sidebar tab wrapper');
      },
    };
  },
});
