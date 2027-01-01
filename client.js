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
    const VIEW_OPTIONS_KEY = 'dsh-workspace-enchance:view-options';
    const DEFAULT_VIEW_OPTIONS = { layout: 'grouped', sort: 'attention', archive: 'hide' };
    const DAY_MS = 24 * 60 * 60 * 1000;

    const zh = {
      'tabs.label': '会话视图',
      'tabs.recent': '最近',
      'tabs.workspaces': '工作区',
      'search': '搜索会话',
      'section.attention': '需要处理',
      'section.recent': '24 小时内',
      'badge': '{count} 个会话需要处理',
      'row.actions': '会话“{name}”的操作',
      'viewOptions': '视图选项',
      'viewOptions.grouped': '分组显示',
      'viewOptions.flat': '不分组',
      'viewOptions.attentionFirst': '需要处理优先',
      'viewOptions.recentFirst': '最新活动优先',
      'newSession': '新建会话',
      'viewOptions.hideArchived': '隐藏已归档',
      'viewOptions.showArchived': '显示已归档',
      'viewOptions.onlyArchived': '仅显示已归档',
      'search.placeholder': '搜索最近的会话',
      'search.clear': '清除搜索',
      'search.empty.title': '没有找到匹配的会话',
      'search.empty.body': '换个关键词，或调整筛选条件后再试。',
      'empty.filtered.title': '没有符合条件的会话',
      'empty.filtered.body': '调整搜索或筛选条件后再试。',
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
      'status.compact.approval': '审批',
      'status.compact.planReview': '计划',
      'status.compact.question': '回答',
      'status.compact.pending': '处理',
      'status.archived': '已归档',
      'time.justNow': '刚刚',
      'time.minutesAgo': '{count} 分钟前',
      'time.hoursAgo': '{count} 小时前',
      'time.daysAgo': '{count} 天前',
      'workspace.ungrouped': '未分组',
      'workspace.defaultName': '默认工作区',
      'untitled': '未命名',
    };

    const en = {
      'tabs.label': 'Session view',
      'tabs.recent': 'Recent',
      'tabs.workspaces': 'Workspaces',
      'search': 'Search sessions',
      'section.attention': 'Needs attention',
      'section.recent': 'Last 24 hours',
      'badge': '{count} sessions need attention',
      'row.actions': 'Actions for session “{name}”',
      'viewOptions': 'View options',
      'viewOptions.grouped': 'Group sections',
      'viewOptions.flat': 'No grouping',
      'viewOptions.attentionFirst': 'Attention first',
      'viewOptions.recentFirst': 'Latest activity first',
      'newSession': 'New session',
      'viewOptions.hideArchived': 'Hide archived',
      'viewOptions.showArchived': 'Show archived',
      'viewOptions.onlyArchived': 'Archived only',
      'search.placeholder': 'Search recent sessions',
      'search.clear': 'Clear search',
      'search.empty.title': 'No matching sessions',
      'search.empty.body': 'Try another keyword or adjust the filters.',
      'empty.filtered.title': 'No sessions match the current view',
      'empty.filtered.body': 'Adjust the search or filters and try again.',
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
      'status.compact.approval': 'Approval',
      'status.compact.planReview': 'Plan',
      'status.compact.question': 'Answer',
      'status.compact.pending': 'Action',
      'status.archived': 'Archived',
      'time.justNow': 'just now',
      'time.minutesAgo': '{count} min ago',
      'time.hoursAgo': '{count} hr ago',
      'time.daysAgo': '{count} d ago',
      'workspace.ungrouped': 'Ungrouped',
      'workspace.defaultName': 'Default workspace',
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
  position: relative;
  z-index: 2;
  display: flex;
  flex: none;
  align-items: center;
  box-sizing: border-box;
  height: 36px;
  margin: 0;
  padding: 0 1px 0 5px;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: none;
}
.dsh-recent-tablist {
  display: flex;
  flex: none;
  align-items: center;
  gap: 14px;
  height: 36px;
  min-width: 0;
  pointer-events: auto;
}
.dsh-recent-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-sizing: border-box;
  height: 36px;
  margin: 0;
  padding: 0 6px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
.dsh-recent-tab::after {
  position: absolute;
  right: 6px;
  bottom: 0;
  left: 6px;
  height: 2px;
  border-radius: 2px;
  background: transparent;
  content: '';
  transition: background-color 160ms var(--ds-ease-in-out, ease);
}
.dsh-recent-tab:hover {
  color: var(--dsw-alias-label-primary);
}
.dsh-recent-tab[aria-selected="true"] {
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.dsh-recent-tab[aria-selected="true"]::after {
  background: var(--dsw-alias-state-business-primary);
}
.dsh-recent-tab:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}
.dsh-recent-tabcount {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 400;
  line-height: 16px;
}
.dsh-recent-headeractions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  pointer-events: auto;
}
.dsh-recent-hbutton {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dsh-recent-hbutton:hover {
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent));
}
.dsh-recent-hbutton:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}
.dsh-recent-searchbar {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  box-sizing: border-box;
  height: 32px;
  min-width: 0;
  padding: 0 4px 0 0;
  border: 0.5px solid var(--dsw-alias-border-l4, var(--dsw-alias-border-l2));
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  pointer-events: auto;
}
.dsh-recent-searchglyph {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 32px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-recent-searchinput {
  flex: 1;
  width: 0;
  min-width: 0;
  margin-left: -2px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 18px;
}
.dsh-recent-searchinput::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.dsh-recent-searchclear {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.dsh-recent-searchclear:hover {
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent));
}
.dsh-recent-searchclear:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}
.dsh-recent-scroll {
  flex: 1 1 auto;
  min-height: 0;
  margin: 0 -6px 0 -4px;
  padding: 0 1px 0 4px;
  overflow-x: hidden;
  overflow-y: auto;
  outline: none;
  scrollbar-gutter: stable;
}
.dsh-recent-scroll:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}
.dsh-recent-original {
  display: flex;
  flex: 1 1 auto;
  width: 100%;
  margin-top: -36px;
  min-width: 0;
  min-height: 0;
}
.dsh-recent-original > * {
  flex: 1 1 auto;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 0;
}
.dsh-recent-original > * > [data-sidebar-workspace-header] {
  width: 100% !important;
  max-width: 100% !important;
  margin-right: 0 !important;
}
.dsh-recent-original [data-sidebar-list-area] {
  margin-top: 8px;
}
.dsh-recent-shell:has([data-sidebar-workspace-header] input[tabindex="0"]) .dsh-recent-tabs {
  visibility: hidden;
}
/* The sidebar tabs already name the view; keep the native toolbar's actions
   but avoid repeating its section label below the tabs. */
.dsh-recent-original [data-sidebar-workspace-header] > span:first-child {
  display: none;
}
.dsh-recent-scontent {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 100%;
  padding: 0 0 16px;
}
.dsh-recent-scontent-state {
  flex: 1 1 auto;
  align-items: center;
  justify-content: center;
}
.dsh-recent-group + .dsh-recent-group {
  margin-top: 8px;
}
.dsh-recent-group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  height: 36px;
  padding: 0 8px 0 11px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}
.dsh-recent-rowlist {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-recent-srow {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 2px;
  box-sizing: border-box;
  width: 100%;
  min-height: 48px;
  margin: 0;
  padding: 6px calc(var(--dsh-sidebar-row-padding, 12px) - var(--dsh-sidebar-paint-inset, 3px));
  border: 0;
  border-inline: var(--dsh-sidebar-paint-inset, 3px) solid transparent;
  border-radius: var(--dsw-radius-lg, 12px);
  background: transparent;
  background-clip: padding-box;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
}
.dsh-recent-srow:hover {
  background-color: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent));
}
.dsh-recent-srow.selected,
.dsh-recent-srow.menuOpen {
  background-color: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent));
}
.dsh-recent-srow.archived .dsh-recent-stitle,
.dsh-recent-srow.archived .dsh-recent-sws {
  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary));
}
.dsh-recent-srow:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-alias-state-business-primary);
  outline-offset: -2px;
}
.dsh-recent-sheading {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
}
.dsh-recent-sicon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-recent-sicon.running,
.dsh-recent-sicon.unread {
  color: var(--dsw-alias-state-business-primary);
}
.dsh-recent-sicon.pending {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-recent-sicon.error {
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
.dsh-recent-stitle {
  flex: 1;
  min-width: 0;
  margin: 0 12px 0 var(--dsh-sidebar-label-gap, 6px);
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-recent-stime {
  flex: none;
  margin-inline-end: -1px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 10px;
  line-height: 16px;
  white-space: nowrap;
}
.dsh-recent-smeta {
  display: flex;
  align-items: center;
  min-width: 0;
  margin-left: calc(16px + var(--dsh-sidebar-label-gap, 6px));
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 17px;
  white-space: nowrap;
}
.dsh-recent-sws {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-recent-sactions {
  display: none;
  flex: none;
  align-items: center;
  gap: 12px;
  margin-left: 1px;
}
.dsh-recent-squick {
  display: contents;
}
.dsh-recent-srow:hover .dsh-recent-stime,
.dsh-recent-srow:focus-within .dsh-recent-stime,
.dsh-recent-srow.menuOpen .dsh-recent-stime {
  display: none;
}
.dsh-recent-srow:hover .dsh-recent-sactions,
.dsh-recent-srow:focus-within .dsh-recent-sactions,
.dsh-recent-srow.menuOpen .dsh-recent-sactions {
  display: inline-flex;
}
@media (hover: none) {
  .dsh-recent-srow .dsh-recent-stime {
    display: none;
  }
  .dsh-recent-sactions {
    display: inline-flex;
  }
}
.dsh-recent-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.dsh-recent-sstate {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
}
.dsh-recent-sstate-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary));
}
.dsh-recent-sstate strong {
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  font-weight: 400;
  line-height: 20px;
}
.dsh-recent-sstate p {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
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

    function pendingCompactKey(key) {
      switch (key) {
        case 'approval': return 'status.compact.approval';
        case 'plan-review': return 'status.compact.planReview';
        case 'question': return 'status.compact.question';
        default: return 'status.compact.pending';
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

    function compareAttention(a, b) {
      if (a.pending || b.pending) {
        if (Boolean(a.pending) !== Boolean(b.pending)) return a.pending ? -1 : 1;
        const pa = pendingRank(a.pending);
        const pb = pendingRank(b.pending);
        if (pa !== pb) return pa - pb;
      }
      if (a.running !== b.running) return a.running ? -1 : 1;
      if (a.unread !== b.unread) return a.unread ? -1 : 1;
      return b.updatedAt - a.updatedAt;
    }

    // Build the cross-workspace rows from shared snapshots. Hidden rows follow
    // the same rules as the built-in Workspace browser: no subagent/side rows,
    // no archived rows, and no blank rows unless they carry real activity.
    function collect(
      list, workspaces, statuses, now,
      defaultWorkspaceName = 'default-workspace', showCurrent = false, archiveFilter = 'hide',
    ) {
      const currentId = showCurrent
        ? list.ids.find(sessionId => (list.byId[sessionId]?.retainedBy?.mainView ?? 0) > 0)
        : undefined;
      const titles = new Map();
      for (const workspace of workspaces.items) {
        const storedTitle = typeof workspace.title === 'string' ? workspace.title.trim() : '';
        const label = storedTitle === 'default-workspace'
          ? defaultWorkspaceName
          : storedTitle || baseName(workspace.path);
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
        const isArchived = archived.has(sessionId);
        if (isArchived && archiveFilter === 'hide') continue;
        if (!isArchived && archiveFilter === 'only') continue;
        const status = statuses.get(sessionId);
        const running = !isArchived && (row.running === true || status?.running === true);
        const unread = !isArchived && status?.completionUnread === true;
        const pending = isArchived ? null : pendingKey(status);
        const attention = Boolean(pending) || running || unread;
        const recent = row.updatedAt >= cutoff;
        if (!attention && !recent) continue;
        entries.push({
          id: sessionId,
          title: row.displayTitle || row.title || '',
          workspace: titles.get(sessionId) || baseName(row.cwd),
          updatedAt: row.updatedAt || 0,
          archived: isArchived,
          running,
          unread,
          failed: !isArchived && status?.completionFailed === true,
          pending,
          pendingLabelKey: pending ? pendingLabelKey(pending) : null,
          attention,
          selected: sessionId === currentId && !isArchived,
        });
      }
      const attentionRows = entries.filter(entry => entry.attention).sort(compareAttention);
      const recentRows = entries
        .filter(entry => !entry.attention)
        .sort((a, b) => b.updatedAt - a.updatedAt);
      return { attention: attentionRows, recent: recentRows };
    }

    function filterGrouped(grouped, query) {
      const terms = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (terms.length === 0) return grouped;
      const matches = (entry) => {
        const haystack = `${entry.title}\n${entry.workspace}\n${entry.id}`.toLowerCase();
        return terms.every(term => haystack.includes(term));
      };
      return {
        attention: grouped.attention.filter(matches),
        recent: grouped.recent.filter(matches),
      };
    }

    function sortEntries(rows, sort) {
      return [...rows].sort(sort === 'recent'
        ? (a, b) => b.updatedAt - a.updatedAt
        : compareAttention);
    }

    function arrangeRecent(grouped, options) {
      if (options.layout === 'flat') {
        return [{
          key: 'all',
          titleKey: null,
          rows: sortEntries([...grouped.attention, ...grouped.recent], options.sort),
        }];
      }
      return [
        { key: 'attention', titleKey: 'section.attention', rows: sortEntries(grouped.attention, options.sort) },
        { key: 'recent', titleKey: 'section.recent', rows: sortEntries(grouped.recent, options.sort) },
      ].filter(section => section.rows.length > 0);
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

    function readViewOptions() {
      try {
        const raw = window.localStorage.getItem(VIEW_OPTIONS_KEY);
        if (!raw) return DEFAULT_VIEW_OPTIONS;
        const stored = JSON.parse(raw);
        return {
          layout: stored?.layout === 'flat' ? 'flat' : 'grouped',
          sort: stored?.sort === 'recent' ? 'recent' : 'attention',
          archive: stored?.archive === 'show' ? 'show' : stored?.archive === 'only' ? 'only' : 'hide',
        };
      } catch {
        return DEFAULT_VIEW_OPTIONS;
      }
    }

    function writeViewOptions(options) {
      try {
        window.localStorage.setItem(VIEW_OPTIONS_KEY, JSON.stringify(options));
      } catch {
        // Storage may be unavailable; the in-memory view still updates.
      }
    }

    function createViewOptionsStore() {
      let snapshot = readViewOptions();
      const listeners = new Set();
      return {
        getSnapshot: () => snapshot,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        set: (patch) => {
          const next = { ...snapshot, ...patch };
          if (next.layout === snapshot.layout && next.sort === snapshot.sort && next.archive === snapshot.archive) return;
          snapshot = next;
          writeViewOptions(next);
          for (const listener of [...listeners]) listener();
        },
      };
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

    function SearchGlyph({ size }) {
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
      h('circle', { cx: 10.8, cy: 10.8, r: 6.8 }),
      h('path', { d: 'm16 16 4.2 4.2' }));
    }

    function SlidersGlyph({ size }) {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M4 8h8' }),
      h('circle', { cx: 14, cy: 8, r: 2 }),
      h('path', { d: 'M16 8h4' }),
      h('path', { d: 'M4 16h4' }),
      h('circle', { cx: 10, cy: 16, r: 2 }),
      h('path', { d: 'M12 16h8' }));
    }

    function NewChatGlyph() {
      return h('svg', {
        width: 14,
        height: 14,
        'data-icon': 'dsw-icon-new-chat-outline-medium',
        'aria-hidden': true,
      }, h('use', { href: '#dsw-icon-new-chat-outline-medium' }));
    }

    function ClearGlyph() {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: 12,
        height: 12,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'm6 6 12 12M18 6 6 18' }));
    }

    function CheckGlyph() {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: 16,
        height: 16,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.9,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, h('path', { d: 'm5 12.5 4.2 4.2L19 7' }));
    }

    function BlankGlyph() {
      return h('svg', {
        viewBox: '0 0 24 24',
        width: 16,
        height: 16,
        fill: 'none',
        'aria-hidden': true,
      });
    }

    function Signal({ entry }) {
      if (entry.archived) return null;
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

    function RecentRow({
      entry, now, t, open, notifyArchivedNotOpenable, renderFactorySlot, renderSlot, useContextMenu, useContextMenuOpener,
    }) {
      const { getTriggerProps } = useContextMenu();
      const menuOpener = React.useId();
      const menuOpen = useContextMenuOpener(opener => opener === menuOpener);
      const workspace = entry.workspace || t('workspace.ungrouped');
      const title = entry.title || t('untitled');
      const status = entry.archived ? t('status.archived') : statusText(entry, t);
      const kind = entry.archived ? 'archived' : signalKind(entry);
      const pendingLabel = entry.pending ? t(pendingCompactKey(entry.pending)) : undefined;
      const trailing = pendingLabel ?? relativeTime(now, entry.updatedAt, t);
      const target = {
        kind: 'session',
        value: { sessionId: entry.id, displayTitle: title },
      };
      const activate = () => {
        if (entry.archived) {
          if (typeof notifyArchivedNotOpenable === 'function') notifyArchivedNotOpenable();
          return;
        }
        open(entry.id);
      };
      const triggerProps = getTriggerProps(target, {
        onKeyDown: (event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key !== 'Enter' && event.key !== ' ') return;
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          activate();
        },
      }, menuOpener);
      return h('li', { role: 'none' },
        h('div', {
          role: 'treeitem',
          className: `dsh-recent-srow${entry.selected ? ' selected' : ''}${menuOpen ? ' menuOpen' : ''}${entry.archived ? ' archived' : ''}`,
          'aria-selected': entry.selected,
          title,
          onClick: activate,
          ...triggerProps,
        },
        h('span', { className: 'dsh-recent-sheading' },
          h('span', { className: `dsh-recent-sicon ${kind}`, 'aria-hidden': true },
            h(Signal, { entry })),
          h('span', { className: 'dsh-recent-stitle' }, title),
          entry.pending
            ? h('span', { className: 'dsh-recent-stime' }, trailing)
            : h('time', {
              className: 'dsh-recent-stime',
              dateTime: new Date(entry.updatedAt).toISOString(),
            }, trailing),
          h('span', { className: 'dsh-recent-sactions', onClick: event => event.stopPropagation() },
            renderFactorySlot('contextMenu.button', {
              target,
              label: t('row.actions', { name: title }),
              size: 'row',
              opener: menuOpener,
            }),
            h('span', { className: 'dsh-recent-squick' },
              renderSlot('sidebar.workspaces.session.row.action', {
                sessionId: entry.id,
                displayTitle: title,
              })))),
        h('span', { className: 'dsh-recent-smeta' },
          h('span', { className: 'dsh-recent-sws' }, workspace)),
        h('span', { className: 'dsh-recent-sr' }, status)));
    }

    function RecentGroup({
      title, rows, now, t, open, notifyArchivedNotOpenable, renderFactorySlot, renderSlot, useContextMenu, useContextMenuOpener,
    }) {
      if (rows.length === 0) return null;
      const label = title || t('tabs.recent');
      return h('section', { className: 'dsh-recent-group', 'aria-label': label },
        title && h('div', { className: 'dsh-recent-group-head' },
          h('span', null, title)),
        h('ul', { className: 'dsh-recent-rowlist', role: 'tree', 'aria-label': label },
          rows.map(entry => h(RecentRow, {
            key: entry.id, entry, now, t, open, notifyArchivedNotOpenable,
            renderFactorySlot, renderSlot, useContextMenu, useContextMenuOpener,
          }))));
    }

    function RecentList({
      useSessions, useWorkspaces, useSessionStatus, usePanelInfo, open, t,
      renderFactorySlot, renderSlot, useContextMenu, useContextMenuOpener, prefs, searchQuery, notifyArchivedNotOpenable,
    }) {
      const list = useSessions(state => state);
      const workspaces = useWorkspaces(state => state);
      const statuses = useSessionStatus(state => state);
      const showCurrent = usePanelInfo(info => info.activePanelId === null);
      const options = React.useSyncExternalStore(prefs.subscribe, prefs.getSnapshot, prefs.getSnapshot);
      const [now, setNow] = React.useState(() => Date.now());

      React.useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(timer);
      }, []);

      const defaultWorkspaceName = t('workspace.defaultName');
      const grouped = React.useMemo(
        () => collect(list, workspaces, statuses, now, defaultWorkspaceName, showCurrent, options.archive),
        [list, workspaces, statuses, now, defaultWorkspaceName, showCurrent, options.archive],
      );
      const filtered = React.useMemo(
        () => filterGrouped(grouped, searchQuery),
        [grouped, searchQuery],
      );
      const sections = React.useMemo(
        () => arrangeRecent(filtered, options),
        [filtered, options],
      );
      const empty = sections.every(section => section.rows.length === 0);
      const hasQuery = searchQuery.trim() !== '';
      if (empty) {
        const filteredEmpty = hasQuery || options.archive !== 'hide';
        return h('div', { className: 'dsh-recent-scontent dsh-recent-scontent-state' },
          list.phase === 'pending' && grouped.attention.length === 0 && grouped.recent.length === 0
            ? h('div', { className: 'dsh-recent-sstate', role: 'status' }, t('loading'))
            : h('div', { className: 'dsh-recent-sstate' },
              h('span', { className: 'dsh-recent-sstate-icon' }, h(ClockGlyph, { size: 20 })),
              h('strong', null, t(hasQuery ? 'search.empty.title' : filteredEmpty ? 'empty.filtered.title' : 'empty.title')),
              h('p', null, t(hasQuery ? 'search.empty.body' : filteredEmpty ? 'empty.filtered.body' : 'empty.body'))));
      }
      return h('div', { className: 'dsh-recent-scontent' },
        sections.map(section => h(RecentGroup, {
          key: section.key,
          title: section.titleKey ? t(section.titleKey) : null,
          rows: section.rows,
          now, t, open, notifyArchivedNotOpenable,
          renderFactorySlot, renderSlot, useContextMenu, useContextMenuOpener,
        })));
    }

    function AttentionBadge({ useSessions, useWorkspaces, useSessionStatus, t }) {
      const list = useSessions(state => state);
      const workspaces = useWorkspaces(state => state);
      const statuses = useSessionStatus(state => state);
      const defaultWorkspaceName = t('workspace.defaultName');
      const count = React.useMemo(
        () => collect(list, workspaces, statuses, Date.now(), defaultWorkspaceName).attention.length,
        [list, workspaces, statuses, defaultWorkspaceName],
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
    function makeWorkspaceSidebar(Original, locale, viewMenu) {
      return function WorkspaceWithRecent(props) {
        const t = useRecentLocale(locale);
        const [view, setView] = React.useState(readView);
        const { bindScrollerRef } = props.useSectionScroller();
        const recentTabRef = React.useRef(null);
        const workspacesTabRef = React.useRef(null);
        const baseId = React.useId();
        const [searchOpen, setSearchOpen] = React.useState(false);
        const [searchQuery, setSearchQuery] = React.useState('');
        const searchInputRef = React.useRef(null);
        const viewMenuOpener = React.useId();
        const activeMenuOpener = React.useSyncExternalStore(
          viewMenu.subscribe, viewMenu.getSnapshot, viewMenu.getSnapshot,
        );
        const viewMenuOpen = activeMenuOpener === viewMenuOpener;
        const canCreateSession = props.useRemoteAccess('session/create');

        React.useEffect(() => {
          if (!searchOpen || !props.wide) return undefined;
          const frame = requestAnimationFrame(() => {
            const input = searchInputRef.current;
            if (!input) return;
            input.focus();
            input.select?.();
          });
          return () => cancelAnimationFrame(frame);
        }, [searchOpen, props.wide]);

        if (!props.wide) return h(Original, props);

        const selectView = (next) => {
          setView(next);
          writeView(next);
          if (next !== 'recent') {
            setSearchOpen(false);
            setSearchQuery('');
          }
        };
        const closeSearch = () => {
          setSearchOpen(false);
          setSearchQuery('');
        };
        const openSearch = () => {
          if (view === 'recent') setSearchOpen(true);
        };
        const openFromRecent = (sessionId) => {
          if (searchOpen) closeSearch();
          props.open(sessionId);
        };
        const openViewOptions = (event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          viewMenu.toggle(viewMenuOpener, { x: rect.left, y: rect.bottom });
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
          },
          view === 'recent' && searchOpen && h('div', { className: 'dsh-recent-searchbar' },
            h('span', { className: 'dsh-recent-searchglyph', 'aria-hidden': true },
              h(SearchGlyph, { size: 14 })),
            h('input', {
              ref: searchInputRef,
              className: 'dsh-recent-searchinput',
              type: 'text',
              value: searchQuery,
              placeholder: t('search.placeholder'),
              'aria-label': t('search.placeholder'),
              onChange: event => setSearchQuery(event.target.value),
              onKeyDown: (event) => {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                closeSearch();
              },
            }),
            h('button', {
              type: 'button',
              className: 'dsh-recent-searchclear',
              'aria-label': t('search.clear'),
              title: t('search.clear'),
              onClick: closeSearch,
            }, h(ClearGlyph))),
          (!searchOpen || view !== 'recent') && h('div', {
            className: 'dsh-recent-tablist',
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
          view === 'recent' && !searchOpen && h('div', { className: 'dsh-recent-headeractions' },
            h('button', {
              type: 'button',
              className: 'dsh-recent-hbutton',
              'aria-label': t('search'),
              title: t('search'),
              onClick: openSearch,
            }, h(SearchGlyph, { size: 14 })),
            h('button', {
              type: 'button',
              className: 'dsh-recent-hbutton',
              'aria-label': t('viewOptions'),
              title: t('viewOptions'),
              'aria-haspopup': 'menu',
              'aria-expanded': viewMenuOpen,
              onClick: openViewOptions,
            }, h(SlidersGlyph, { size: 16 })),
            canCreateSession && h('button', {
              type: 'button',
              className: 'dsh-recent-hbutton',
              'aria-label': t('newSession'),
              title: t('newSession'),
              onClick: () => props.startSession(),
            }, h(NewChatGlyph)))),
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
              usePanelInfo: props.usePanelInfo,
              open: openFromRecent,
              renderFactorySlot: props.renderFactorySlot,
              renderSlot: props.renderSlot,
              useContextMenu: props.useContextMenu,
              useContextMenuOpener: props.useContextMenuOpener,
              prefs: viewMenu.prefs,
              searchQuery,
              notifyArchivedNotOpenable: props.notifyArchivedNotOpenable,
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
      inject: ['slots', 'locale', 'contextMenus'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'workspace-enhance: dictionaries');
        const locale = makeLocale(ctx.locale);
        const t = ctx.locale.bind(NS);
        const prefs = createViewOptionsStore();
        const mark = selected => ({ key: selected ? 'recent-check' : 'recent-blank' });
        const viewTarget = { kind: 'recentView', value: {} };
        const viewMenu = {
          prefs,
          subscribe: listener => ctx.contextMenus.opener.subscribe(listener),
          getSnapshot: () => ctx.contextMenus.opener.getSnapshot(),
          toggle(opener, point) {
            if (ctx.contextMenus.opener.getSnapshot() === opener) ctx.contextMenus.close();
            else ctx.contextMenus.open(viewTarget, point, { opener });
          },
        };

        ctx.effect(() => ctx.contextMenus.register({
          id: 'recent-view-options',
          target: 'recentView',
          order: 0,
          resolve: () => {
            const current = prefs.getSnapshot();
            return [
              {
                id: 'grouped',
                label: t('viewOptions.grouped'),
                icon: mark(current.layout === 'grouped'),
                run: () => prefs.set({ layout: 'grouped' }),
              },
              {
                id: 'flat',
                label: t('viewOptions.flat'),
                icon: mark(current.layout === 'flat'),
                run: () => prefs.set({ layout: 'flat' }),
              },
              {
                id: 'attention-first',
                label: t('viewOptions.attentionFirst'),
                icon: mark(current.sort === 'attention'),
                separatorBefore: true,
                run: () => prefs.set({ sort: 'attention' }),
              },
              {
                id: 'recent-first',
                label: t('viewOptions.recentFirst'),
                icon: mark(current.sort === 'recent'),
                run: () => prefs.set({ sort: 'recent' }),
              },
              {
                id: 'hide-archived',
                label: t('viewOptions.hideArchived'),
                icon: mark(current.archive === 'hide'),
                separatorBefore: true,
                run: () => prefs.set({ archive: 'hide' }),
              },
              {
                id: 'show-archived',
                label: t('viewOptions.showArchived'),
                icon: mark(current.archive === 'show'),
                run: () => prefs.set({ archive: 'show' }),
              },
              {
                id: 'only-archived',
                label: t('viewOptions.onlyArchived'),
                icon: mark(current.archive === 'only'),
                run: () => prefs.set({ archive: 'only' }),
              },
            ];
          },
        }), 'workspace-enhance: recent view options');

        ctx.slots.inject('contextMenu.icon', function* () {
          yield ctx.slots.register({ name: 'contextMenu.icon', key: 'recent-check' }, CheckGlyph);
          yield ctx.slots.register({ name: 'contextMenu.icon', key: 'recent-blank' }, BlankGlyph);
        });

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
            wrapped = makeWorkspaceSidebar(originalComponent, locale, viewMenu);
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
