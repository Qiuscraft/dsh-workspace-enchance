import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8');
const marker = '    return {\n      inject:';
assert.ok(source.includes(marker), 'client factory return marker is missing');
const instrumented = source.replace(
  marker,
  '    globalThis.__recentTest = { collect, pendingKey, pendingLabelKey, pendingCompactKey, signalKind, relativeTime, arrangeRecent, filterGrouped };\n' + marker,
);

let factory;
const sandbox = {
  window: {
    __ModuleLoader__: {
      load(definition) {
        factory = definition.factory;
      },
    },
  },
};
vm.runInNewContext(instrumented, sandbox);
factory(() => ({}));
const { collect, pendingKey, pendingCompactKey, signalKind, relativeTime, arrangeRecent, filterGrouped } = sandbox.__recentTest;

const NOW = 1_800_000_000_000;
const HOUR = 60 * 60 * 1000;

function summary(id, overrides = {}) {
  return {
    id,
    displayTitle: `Title ${id}`,
    running: false,
    blank: false,
    updatedAt: NOW - HOUR,
    ...overrides,
  };
}

function listOf(rows) {
  return {
    ids: rows.map(row => row.id),
    byId: Object.fromEntries(rows.map(row => [row.id, row])),
    phase: 'ready',
  };
}

test('keeps unread, running, pending, and 24-hour rows only', () => {
  const rows = [
    summary('recent'),
    summary('unread', { updatedAt: NOW - 2 * HOUR }),
    summary('running', { running: true, updatedAt: NOW - 3 * HOUR }),
    summary('archived', { updatedAt: NOW - HOUR }),
    summary('blank', { blank: true, updatedAt: NOW - HOUR }),
    summary('child', { origin: 'subagent', updatedAt: NOW - HOUR }),
    summary('side', { origin: 'side', updatedAt: NOW - HOUR }),
    summary('old', { updatedAt: NOW - 25 * HOUR }),
    summary('old-unread', { updatedAt: NOW - 40 * 24 * HOUR }),
    summary('boundary', { updatedAt: NOW - 24 * HOUR }),
  ];
  const workspaces = {
    items: [{ workspaceId: 'w', title: 'Alpha', path: 'D:/alpha', sessionIds: ['recent', 'unread', 'boundary'] }],
    archivedSessionIds: ['archived'],
  };
  const statuses = new Map([
    ['unread', { running: false, completionUnread: true, completionFailed: false, pendingInteraction: undefined }],
    ['old-unread', { running: false, completionUnread: true, completionFailed: true, pendingInteraction: undefined }],
    ['running', { running: false, completionUnread: false, completionFailed: false, pendingInteraction: undefined }],
  ]);
  const result = collect(listOf(rows), workspaces, statuses, NOW);

  assert.deepEqual([...result.attention.map(row => row.id)], ['running', 'unread', 'old-unread']);
  assert.deepEqual([...result.recent.map(row => row.id)], ['recent', 'boundary']);
  assert.equal(result.recent.find(row => row.id === 'recent').workspace, 'Alpha');
  assert.equal(result.recent.find(row => row.id === 'boundary').workspace, 'Alpha');
  assert.equal(result.attention.find(row => row.id === 'old-unread').failed, true);
  assert.equal(result.attention.find(row => row.id === 'running').running, true);
});

test('orders attention rows by pending interaction, running, unread, then recency', () => {
  const rows = [
    summary('new-unread', { updatedAt: NOW - HOUR }),
    summary('old-running', { running: true, updatedAt: NOW - 5 * HOUR }),
    summary('plan', { updatedAt: NOW - 10 * HOUR }),
    summary('question', { updatedAt: NOW - 11 * HOUR }),
    summary('question-newer', { updatedAt: NOW - 2 * HOUR }),
    summary('approval', { updatedAt: NOW - 20 * HOUR }),
  ];
  const workspaces = { items: [], archivedSessionIds: [] };
  const statusOf = (kind, extra = {}) => ({
    running: false,
    completionUnread: kind === 'unread',
    completionFailed: false,
    pendingInteraction: kind === 'unread' ? undefined : { kind, key: kind, sessionId: 'x' },
    ...extra,
  });
  const statuses = new Map([
    ['new-unread', statusOf('unread')],
    ['old-running', statusOf('none', { running: true })],
    ['plan', statusOf('plan-review')],
    ['question', statusOf('question')],
    ['question-newer', statusOf('question')],
    ['approval', statusOf('approval')],
  ]);
  const result = collect(listOf(rows), workspaces, statuses, NOW);
  assert.deepEqual([...result.attention.map(row => row.id)], [
    'approval', 'plan', 'question-newer', 'question', 'old-running', 'new-unread',
  ]);
});

test('maps pending interaction kinds and derives presentation state', () => {
  assert.equal(pendingKey({ pendingInteraction: { kind: 'approval' } }), 'approval');
  assert.equal(pendingKey({ pendingInteraction: { kind: 'plan-review' } }), 'plan-review');
  assert.equal(pendingKey({ pendingInteraction: { kind: 'question' } }), 'question');
  assert.equal(pendingKey({ pendingInteraction: { kind: 'mcp-elicit' } }), 'other');
  assert.equal(pendingKey({ pendingInteraction: 'question' }), 'question');
  assert.equal(pendingKey({ pendingInteraction: undefined }), null);
  assert.equal(pendingKey(undefined), null);

  assert.equal(signalKind({ pending: 'approval', running: true, unread: true }), 'pending');
  assert.equal(signalKind({ pending: null, running: true, unread: true }), 'running');
  assert.equal(signalKind({ pending: null, running: false, unread: true, failed: true }), 'error');
  assert.equal(signalKind({ pending: null, running: false, unread: true, failed: false }), 'unread');
  assert.equal(signalKind({ pending: null, running: false, unread: false }), 'idle');
});

test('maps pending interactions to compact trailing labels', () => {
  assert.equal(pendingCompactKey('approval'), 'status.compact.approval');
  assert.equal(pendingCompactKey('plan-review'), 'status.compact.planReview');
  assert.equal(pendingCompactKey('question'), 'status.compact.question');
  assert.equal(pendingCompactKey('other'), 'status.compact.pending');
});

test('formats relative activity time', () => {
  const t = (key, vars = {}) => `${key}:${vars.count ?? ''}`;
  assert.equal(relativeTime(NOW, NOW - 10_000, t), 'time.justNow:');
  assert.equal(relativeTime(NOW, NOW - 5 * 60_000, t), 'time.minutesAgo:5');
  assert.equal(relativeTime(NOW, NOW - 3 * HOUR, t), 'time.hoursAgo:3');
  assert.equal(relativeTime(NOW, NOW - 2 * 24 * HOUR, t), 'time.daysAgo:2');
  assert.equal(relativeTime(NOW, NOW + HOUR, t), 'time.justNow:');
});

test('localizes the automatic default workspace title', () => {
  const result = collect(
    listOf([summary('default-session')]),
    {
      items: [{
        workspaceId: 'w',
        title: 'default-workspace',
        path: 'C:/Users/example/Documents/deepseek-harness/default-workspace',
        sessionIds: ['default-session'],
      }],
      archivedSessionIds: [],
    },
    new Map(),
    NOW,
    'Default workspace',
  );
  assert.equal(result.recent[0].workspace, 'Default workspace');
});

test('marks the main-view session only while the conversation is showing', () => {
  const rows = [
    summary('current', { retainedBy: { mainView: 1 } }),
    summary('other'),
  ];
  const workspaces = { items: [], archivedSessionIds: [] };
  const hidden = collect(listOf(rows), workspaces, new Map(), NOW, 'Default workspace', false);
  assert.equal(hidden.recent.every(row => row.selected === false), true);
  const shown = collect(listOf(rows), workspaces, new Map(), NOW, 'Default workspace', true);
  assert.equal(shown.recent.find(row => row.id === 'current').selected, true);
  assert.equal(shown.recent.find(row => row.id === 'other').selected, false);
});

test('switches between grouped and flat recent views and ordering', () => {
  const rows = [
    summary('old-unread', { updatedAt: NOW - 5 * HOUR }),
    summary('new-read', { updatedAt: NOW - HOUR }),
    summary('older-read', { updatedAt: NOW - 3 * HOUR }),
  ];
  const statuses = new Map([
    ['old-unread', { running: false, completionUnread: true, completionFailed: false, pendingInteraction: undefined }],
  ]);
  const grouped = collect(
    listOf(rows),
    { items: [], archivedSessionIds: [] },
    statuses,
    NOW,
  );

  const sections = arrangeRecent(grouped, { layout: 'grouped', sort: 'attention' });
  assert.deepEqual([...sections.map(section => section.key)], ['attention', 'recent']);
  assert.deepEqual([...sections[0].rows.map(row => row.id)], ['old-unread']);
  assert.deepEqual([...sections[1].rows.map(row => row.id)], ['new-read', 'older-read']);

  const flat = arrangeRecent(grouped, { layout: 'flat', sort: 'recent' });
  assert.equal(flat[0].titleKey, null);
  assert.deepEqual([...flat[0].rows.map(row => row.id)], ['new-read', 'older-read', 'old-unread']);

  const attentionSorted = arrangeRecent(grouped, { layout: 'grouped', sort: 'recent' });
  assert.deepEqual([...attentionSorted[0].rows.map(row => row.id)], ['old-unread']);
});

test('filters archived sessions while archived rows never count as attention', () => {
  const rows = [
    summary('active', { updatedAt: NOW - HOUR }),
    summary('archived', { updatedAt: NOW - 2 * HOUR }),
    summary('old-archived', { updatedAt: NOW - 30 * HOUR }),
  ];
  const workspaces = { items: [], archivedSessionIds: ['archived', 'old-archived'] };
  const statuses = new Map([
    ['archived', { running: true, completionUnread: true, completionFailed: true, pendingInteraction: { kind: 'approval' } }],
  ]);

  const hidden = collect(listOf(rows), workspaces, statuses, NOW);
  assert.deepEqual([...hidden.attention.map(row => row.id)], []);
  assert.deepEqual([...hidden.recent.map(row => row.id)], ['active']);

  const shown = collect(listOf(rows), workspaces, statuses, NOW, 'Default workspace', false, 'show');
  assert.deepEqual([...shown.attention.map(row => row.id)], []);
  assert.deepEqual([...shown.recent.map(row => row.id)], ['active', 'archived']);
  assert.equal(shown.recent.find(row => row.id === 'archived').archived, true);

  const only = collect(listOf(rows), workspaces, statuses, NOW, 'Default workspace', false, 'only');
  assert.deepEqual([...only.recent.map(row => row.id)], ['archived']);
});

test('filters the recent rows by title, workspace, and session id terms', () => {
  const rows = [
    summary('session-alpha', { displayTitle: 'Alpha launch notes', updatedAt: NOW - HOUR }),
    summary('session-beta', { displayTitle: 'Beta budget', updatedAt: NOW - 2 * HOUR }),
    summary('session-gamma', { displayTitle: 'Gamma review', updatedAt: NOW - 3 * HOUR }),
  ];
  const workspaces = {
    items: [{
      workspaceId: 'w',
      title: 'Research workspace',
      path: 'D:/research',
      sessionIds: ['session-alpha', 'session-beta'],
    }],
    archivedSessionIds: [],
  };
  const grouped = collect(listOf(rows), workspaces, new Map(), NOW, 'Default workspace');

  assert.deepEqual([...filterGrouped(grouped, 'alpha').recent.map(row => row.id)], ['session-alpha']);
  assert.deepEqual([...filterGrouped(grouped, 'research').recent.map(row => row.id)], ['session-alpha', 'session-beta']);
  assert.deepEqual([...filterGrouped(grouped, 'gamma-review').recent.map(row => row.id)], []);
  assert.deepEqual([...filterGrouped(grouped, 'gamma review').recent.map(row => row.id)], ['session-gamma']);
  assert.deepEqual([...filterGrouped(grouped, 'session-gamma').recent.map(row => row.id)], ['session-gamma']);
});
