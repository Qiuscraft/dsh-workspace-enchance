// dsh-workspace-enchance: a Recent panel that collects sessions across workspaces.
//
// The panel is a normal global sidebar panel. It reads the shared Session list,
// Session UI status, and Workspace snapshot from the slot props; it never scans
// DOM or session logs and owns no persisted state.

window.__ModuleLoader__.load({
  id: 'dsh-workspace-enchance',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'workspaceEnhance';
    const PANEL_ID = 'recent';
    const DAY_MS = 24 * 60 * 60 * 1000;

    const zh = {
      'panel': '最近',
      'page.title': '最近',
      'page.subtitle': '跨工作区聚合未读、执行中和 24 小时内聊过的会话。',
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
      'panel': 'Recent',
      'page.title': 'Recent',
      'page.subtitle': 'Unread, running, and sessions active in the last 24 hours, across every workspace.',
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
.dsh-recent-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-size: 14px;
  line-height: 1.6;
}
.dsh-recent-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.dsh-recent-content {
  box-sizing: border-box;
  max-width: calc(960px + 2 * clamp(24px, 4vw, 48px));
  min-height: 100%;
  margin: 0 auto;
  padding: 0 clamp(24px, 4vw, 48px) 56px;
}
.dsh-recent-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-top: 28px;
  margin-bottom: 28px;
}
.dsh-recent-heading h1 {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.dsh-recent-heading p {
  margin: 6px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-recent-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dsh-recent-stat {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  padding: 5px 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-recent-stat strong {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 500;
}
.dsh-recent-section + .dsh-recent-section {
  margin-top: 28px;
}
.dsh-recent-section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.dsh-recent-section-head h2 {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
}
.dsh-recent-count {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}
.dsh-recent-list {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  background: var(--dsw-alias-bg-layer-1);
  list-style: none;
}
.dsh-recent-list > li + li {
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.dsh-recent-row {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  width: 100%;
  min-height: 64px;
  margin: 0;
  padding: 12px 16px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-recent-row:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent);
}
.dsh-recent-row:active {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.dsh-recent-row:focus-visible {
  z-index: 1;
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
}
.dsh-recent-signal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  color: var(--dsw-alias-state-idle-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-idle-primary) 10%, transparent);
}
.dsh-recent-signal.running,
.dsh-recent-signal.unread {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
}
.dsh-recent-signal.pending {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent);
}
.dsh-recent-signal.error {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent);
}
.dsh-recent-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: currentColor;
}
.dsh-recent-spinner {
  box-sizing: border-box;
  width: 17px;
  height: 17px;
  border: 2px solid color-mix(in srgb, currentColor 25%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: dsh-recent-spin 0.9s linear infinite;
}
@keyframes dsh-recent-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-recent-spinner { animation: none; }
}
.dsh-recent-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.dsh-recent-title {
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 21px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-recent-sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-recent-workspace {
  max-width: min(340px, 46vw);
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-recent-separator {
  color: var(--dsw-alias-label-secondary);
  opacity: 0.7;
}
.dsh-recent-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  max-width: 280px;
}
.dsh-recent-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 10%, transparent);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.dsh-recent-tag.brand {
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
}
.dsh-recent-tag.warn {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent);
}
.dsh-recent-tag.error {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent);
}
.dsh-recent-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  padding: 72px 24px;
  border: 1px dashed var(--dsw-alias-border-l2);
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1);
  text-align: center;
}
.dsh-recent-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 4px;
  border-radius: 16px;
  color: var(--dsw-alias-label-secondary);
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 9%, transparent);
}
.dsh-recent-empty strong {
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 500;
}
.dsh-recent-empty p {
  max-width: 360px;
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-recent-loading {
  padding: 72px 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  text-align: center;
}
@media (max-width: 640px) {
  .dsh-recent-row {
    grid-template-columns: 30px minmax(0, 1fr);
    gap: 10px 12px;
    padding: 12px;
  }
  .dsh-recent-tags {
    grid-column: 2;
    justify-content: flex-start;
    max-width: none;
  }
  .dsh-recent-workspace {
    max-width: 56vw;
  }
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
        const pa = pendingRank(a.pending);
        const pb = pendingRank(b.pending);
        if (a.pending || b.pending) {
          if (Boolean(a.pending) !== Boolean(b.pending)) return a.pending ? -1 : 1;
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

    function PanelIcon({ size }) {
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
      h('path', { d: 'M3.7 12a8.3 8.3 0 1 0 2.55-5.97' }),
      h('path', { d: 'M3.7 4.7v3.7h3.7' }),
      h('path', { d: 'M12 7.8v4.3l2.9 1.8' }));
    }

    function EmptyState({ t }) {
      return h('div', { className: 'dsh-recent-empty' },
        h('span', { className: 'dsh-recent-empty-icon' }, h(ClockGlyph, { size: 26 })),
        h('strong', null, t('empty.title')),
        h('p', null, t('empty.body')));
    }

    function Signal({ entry }) {
      const kind = signalKind(entry);
      if (kind === 'running') {
        return h('span', { className: 'dsh-recent-spinner', 'aria-hidden': true });
      }
      if (kind === 'unread' || kind === 'error') {
        return h('span', { className: 'dsh-recent-dot', 'aria-hidden': true });
      }
      if (kind === 'pending') {
        return h('svg', {
          viewBox: '0 0 24 24',
          width: 18,
          height: 18,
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
      return h(ClockGlyph, { size: 17 });
    }

    function tagsOf(entry, t) {
      const tags = [];
      if (entry.pending) tags.push({ kind: 'warn', label: t(entry.pendingLabelKey) });
      if (entry.running) tags.push({ kind: 'brand', label: t('status.running') });
      if (entry.unread) tags.push({ kind: entry.failed ? 'error' : 'brand', label: t(entry.failed ? 'status.failed' : 'status.unread') });
      return tags;
    }

    function SessionRow({ entry, now, t, onOpen }) {
      const tags = tagsOf(entry, t);
      const workspace = entry.workspace || t('workspace.ungrouped');
      const title = entry.title || t('untitled');
      return h('li', null,
        h('button', {
          type: 'button',
          className: 'dsh-recent-row',
          onClick: () => onOpen(entry.id),
          title,
        },
        h('span', { className: `dsh-recent-signal ${signalKind(entry)}`, 'aria-hidden': true },
          h(Signal, { entry })),
        h('span', { className: 'dsh-recent-main' },
          h('span', { className: 'dsh-recent-title' }, title),
          h('span', { className: 'dsh-recent-sub' },
            h('span', { className: 'dsh-recent-workspace' }, workspace),
            h('span', { className: 'dsh-recent-separator', 'aria-hidden': true }, '·'),
            h('time', { dateTime: new Date(entry.updatedAt).toISOString() }, relativeTime(now, entry.updatedAt, t)))),
        tags.length > 0 && h('span', { className: 'dsh-recent-tags' },
          tags.map(tag => h('span', { key: tag.label, className: `dsh-recent-tag ${tag.kind}` }, tag.label)))));
    }

    function RecentSection({ title, count, rows, now, t, onOpen }) {
      if (rows.length === 0) return null;
      return h('section', { className: 'dsh-recent-section', 'aria-label': title },
        h('div', { className: 'dsh-recent-section-head' },
          h('h2', null, title),
          h('span', { className: 'dsh-recent-count' }, String(count))),
        h('ul', { className: 'dsh-recent-list' },
          rows.map(entry => h(SessionRow, { key: entry.id, entry, now, t, onOpen }))));
    }

    function RecentPage(props) {
      const { useSessions, useWorkspaces, useSessionStatus, openSession, t } = props;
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
      const runningCount = grouped.attention.filter(entry => entry.running).length;
      const unreadCount = grouped.attention.filter(entry => entry.unread).length;
      const pendingCount = grouped.attention.filter(entry => Boolean(entry.pending)).length;

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', { className: 'dsh-recent-page' },
          h('div', { className: 'dsh-recent-scroll' },
            h('div', { className: 'dsh-recent-content' },
              h('header', { className: 'dsh-recent-heading' },
                h('div', null,
                  h('h1', null, t('page.title')),
                  h('p', null, t('page.subtitle'))),
                (runningCount + unreadCount + pendingCount > 0) && h('div', { className: 'dsh-recent-stats' },
                  runningCount > 0 && h('span', { className: 'dsh-recent-stat' },
                    h('strong', null, String(runningCount)), t('status.running')),
                  unreadCount > 0 && h('span', { className: 'dsh-recent-stat' },
                    h('strong', null, String(unreadCount)), t('status.unread')),
                  pendingCount > 0 && h('span', { className: 'dsh-recent-stat' },
                    h('strong', null, String(pendingCount)), t('status.pending')))),
              list.phase === 'pending' && grouped.attention.length === 0 && grouped.recent.length === 0
                ? h('div', { className: 'dsh-recent-loading', role: 'status' }, t('loading'))
                : h(React.Fragment, null,
                  h(RecentSection, {
                    title: t('section.attention'),
                    count: grouped.attention.length,
                    rows: grouped.attention,
                    now,
                    t,
                    onOpen: openSession,
                  }),
                  h(RecentSection, {
                    title: t('section.recent'),
                    count: grouped.recent.length,
                    rows: grouped.recent,
                    now,
                    t,
                    onOpen: openSession,
                  }),
                  grouped.attention.length === 0 && grouped.recent.length === 0 && h(EmptyState, { t }))))));
    }

    function RecentBadge({ useSessions, useWorkspaces, useSessionStatus, t }) {
      const list = useSessions(state => state);
      const workspaces = useWorkspaces(state => state);
      const statuses = useSessionStatus(state => state);
      const count = React.useMemo(
        () => collect(list, workspaces, statuses, Date.now()).attention.length,
        [list, workspaces, statuses],
      );
      if (count === 0) return null;
      const display = count > 99 ? '99+' : String(count);
      return h('span', {
        'aria-label': t('badge', { count }),
        title: t('badge', { count }),
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxSizing: 'border-box',
          minWidth: '18px',
          height: '18px',
          padding: '0 5px',
          borderRadius: '999px',
          color: 'var(--dsw-alias-brand-primary)',
          background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)',
          fontSize: '11px',
          fontWeight: 600,
          lineHeight: '18px',
          fontVariantNumeric: 'tabular-nums',
        },
      }, display);
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'workspace-enhance: dictionaries');
        const t = ctx.locale.bind(NS);

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({
            openSession: (sessionId) => ctx.uiWorkspace.openSession(sessionId),
          }),
        }, RecentPage));

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: -10,
          locale: NS,
          label: () => t('panel'),
        }, PanelIcon));

        ctx.slots.inject('sidebar.panellist.trailing', () => ctx.slots.register({
          name: 'sidebar.panellist.trailing',
          id: PANEL_ID,
          order: 0,
          locale: NS,
        }, RecentBadge));
      },
    };
  },
});
