import test from 'node:test';
import assert from 'node:assert/strict';
import { saveTarget, toWorkStoreError, uniqueWorkName, WorkStoreError } from '../src/services/work-store.js';
import { migrateLegacySave } from '../src/composables/useWorkSession.js';
import { createProjectSnapshot } from '../src/services/project-file.js';
import { createSampleDataset } from '../src/data/sample.js';
import { formatRelativeTime } from '../src/services/relative-time.js';

test('a save goes to the tab\'s own work unless another tab saved it later', () => {
  assert.deepEqual(saveTarget({ workId: null, knownSavedAt: null, stored: null }), { newWork: true });
  assert.deepEqual(saveTarget({ workId: 'a', knownSavedAt: 't1', stored: { savedAt: 't1' } }), { newWork: false });
  assert.deepEqual(saveTarget({ workId: 'a', knownSavedAt: 't1', stored: { savedAt: 't2' } }), { newWork: true }, 'another tab saved after this one');
  assert.deepEqual(saveTarget({ workId: 'a', knownSavedAt: 't1', stored: null }), { newWork: false }, 'deleted meanwhile: saved again');
});

test('a copy gets the first free "(n)" name', () => {
  assert.equal(uniqueWorkName('Iris', []), 'Iris');
  assert.equal(uniqueWorkName('Iris', ['Iris']), 'Iris (2)');
  assert.equal(uniqueWorkName('Iris', ['Iris', 'Iris (2)']), 'Iris (3)');
  assert.equal(uniqueWorkName('Iris (2)', ['Iris', 'Iris (2)']), 'Iris (3)');
});

test('storage errors: a full browser is "quota", others keep their message', () => {
  const quota = Object.assign(new Error('The quota has been exceeded.'), { name: 'QuotaExceededError' });
  assert.equal(toWorkStoreError(quota).code, 'quota');
  assert.equal(toWorkStoreError(new Error('boom')).code, 'failed');
  assert.equal(toWorkStoreError(new Error('boom')).detail, 'boom');
  const own = new WorkStoreError('unavailable');
  assert.equal(toWorkStoreError(own), own);
});

function fakeStorage(entries) {
  const map = new Map(Object.entries(entries));
  return { getItem: (key) => map.get(key) ?? null, removeItem: (key) => map.delete(key), map };
}

test('the earlier "Save locally" becomes a saved work once, and the Notebook-only save is dropped', async () => {
  const dataset = createSampleDataset();
  const project = createProjectSnapshot(dataset, [], { locale: 'en', studioVersion: 'test' });
  const storage = fakeStorage({ rStatsStudioProject: JSON.stringify(project), rStatsStudioNotebook: '[]', other: 'kept' });
  const saved = [];
  const moved = await migrateLegacySave(storage, async (meta, stored) => saved.push({ meta, stored }), { name: 'Previous save', now: '2026-12-17T00:00:00.000Z', newId: () => 'w1' });
  assert.equal(moved, true);
  assert.equal(saved.length, 1);
  assert.deepEqual(
    { id: saved[0].meta.id, name: saved[0].meta.name, rows: saved[0].meta.rows, columns: saved[0].meta.columns, autosave: saved[0].meta.autosave },
    { id: 'w1', name: 'Previous save', rows: dataset.rows.length, columns: dataset.variables.length, autosave: false },
  );
  assert.equal(storage.map.has('rStatsStudioProject'), false);
  assert.equal(storage.map.has('rStatsStudioNotebook'), false);
  assert.equal(storage.map.get('other'), 'kept');
  assert.equal(await migrateLegacySave(storage, async () => assert.fail('nothing left to move'), { name: 'x' }), false);
});

test('a save that cannot be moved stays where it was', async () => {
  const storage = fakeStorage({ rStatsStudioProject: JSON.stringify({ schemaVersion: 999 }) });
  await assert.rejects(migrateLegacySave(storage, async () => {}, { name: 'x' }));
  assert.equal(storage.map.has('rStatsStudioProject'), true);
});

test('saved times read as "5 minutes ago" in the UI language', () => {
  const now = Date.parse('2026-12-17T12:00:00Z');
  assert.equal(formatRelativeTime('2026-12-17T11:55:00Z', 'en', now), '5 minutes ago');
  assert.equal(formatRelativeTime('2026-12-14T12:00:00Z', 'ja', now), '3 日前');
  assert.equal(formatRelativeTime('not a date', 'en', now), '');
});
