import test from 'node:test';
import assert from 'node:assert/strict';
import { addVersion, creationDataset, datasetVersionKey, pruneVersions, reduceToColumns } from '../src/services/dataset-versions.js';
import { createProjectSnapshot, parseProjectSnapshot } from '../src/services/project-file.js';

function dataset(scores = [1, 2, 3], id = 'data-1') {
  return {
    id, name: 'Study', revision: 0,
    variables: [{ id: 'score', name: 'Score', type: 'number', role: 'continuous' }, { id: 'note', name: 'Note', type: 'text', role: 'nominal' }],
    rows: scores.map((score, index) => ({ __rowId: 'r' + index, Score: score, Note: 'x'.repeat(200) })),
  };
}
const card = (id, key, columnIds = ['score']) => ({ id, datasetVersion: key, dependencies: { datasetWide: false, columnIds } });

test('the same data is kept once; another content is a new version', () => {
  const first = addVersion({}, dataset(), [], { dependencies: { columnIds: ['score'] }, recordId: 'a' });
  const again = addVersion(first.versions, { ...dataset(), revision: 5 }, [card('a', first.key)], { dependencies: { columnIds: ['score'] }, recordId: 'b' });
  assert.equal(again.key, first.key, 'the revision number is not part of the content');
  assert.equal(Object.keys(again.versions).length, 1);
  const edited = addVersion(again.versions, dataset([1, 2, 4]), [card('a', first.key), card('b', first.key)], { dependencies: { columnIds: ['score'] }, recordId: 'c' });
  assert.notEqual(edited.key, first.key);
  assert.equal(Object.keys(edited.versions).length, 2);
});

test('data with other names are another version: a card gets back the names of its time', () => {
  const uses = { dependencies: { columnIds: ['score'] } };
  const first = addVersion({}, dataset(), [], { ...uses, recordId: 'a' });
  const renamed = dataset();
  renamed.name = 'Study 2';
  renamed.variables[0].name = 'Points';
  renamed.rows = renamed.rows.map(({ Score, ...row }) => ({ ...row, Points: Score }));
  const second = addVersion(first.versions, renamed, [card('a', first.key)], { ...uses, recordId: 'b' });
  const back = (key) => creationDataset(card('x', key), second.versions).dataset;
  assert.deepEqual([back(first.key).name, back(first.key).variables[0].name, back(first.key).rows[0].Score], ['Study', 'Score', 1]);
  assert.deepEqual([back(second.key).name, back(second.key).variables[0].name, back(second.key).rows[0].Points], ['Study 2', 'Points', 1]);
});

test('a version no card refers to is dropped; a recalculated card lets go of its old version', () => {
  const first = addVersion({}, dataset(), [], { dependencies: { columnIds: ['score'] }, recordId: 'a' });
  const second = addVersion(first.versions, dataset([9, 9, 9]), [card('a', first.key)], { dependencies: { columnIds: ['score'] }, recordId: 'a' });
  assert.deepEqual(Object.keys(second.versions), [second.key]);
});

test('above the limit, the oldest versions keep only the columns their cards used', () => {
  const a = datasetVersionKey(dataset([1, 2, 3]));
  const b = datasetVersionKey(dataset([4, 5, 6]));
  const versions = {
    [a]: { dataset: dataset([1, 2, 3]), savedAt: '2026-01-01', reduced: false },
    [b]: { dataset: dataset([4, 5, 6]), savedAt: '2026-02-01', reduced: false },
  };
  const pruned = pruneVersions(versions, [card('x', a), card('y', b)], 1500);
  assert.equal(pruned[a].reduced, true);
  assert.deepEqual(pruned[a].dataset.variables.map((v) => v.id), ['score']);
  assert.deepEqual(pruned[a].dataset.rows[0], { __rowId: 'r0', Score: 1 });
  assert.equal(pruned[b].reduced, false, 'the newer version is kept whole when that is enough');
});

test('the data a card was made from: its version, or its input snapshot (reduced) for older cards', () => {
  const key = datasetVersionKey(dataset());
  const versions = { [key]: { dataset: dataset(), savedAt: '2026-01-01', reduced: false } };
  assert.equal(creationDataset(card('a', key), versions).reduced, false);
  assert.equal(creationDataset(card('a', key), versions).dataset.rows.length, 3);
  const older = { inputSnapshot: { dataset: reduceToColumns(dataset(), ['score']) } };
  const fallback = creationDataset(older, versions);
  assert.equal(fallback.reduced, true);
  assert.deepEqual(fallback.dataset.variables.map((v) => v.id), ['score']);
  assert.equal(creationDataset({}, versions), null);
});

test('project files carry the versions; files without them still open', () => {
  const key = datasetVersionKey(dataset());
  const project = createProjectSnapshot(dataset(), [], { datasetVersions: { [key]: { dataset: dataset(), savedAt: '2026-01-01', reduced: false } } });
  const parsed = parseProjectSnapshot(JSON.parse(JSON.stringify(project)));
  assert.equal(parsed.datasetVersions[key].dataset.rows.length, 3);
  const { datasetVersions: _omit, integrity: _integrity, ...older } = project;
  assert.deepEqual(parseProjectSnapshot(older).datasetVersions, {});
  assert.throws(() => parseProjectSnapshot({ ...older, datasetVersions: { bad: { savedAt: 1 } } }));
});

test('a reduced version is replaced by the whole data when another card is made from them', () => {
  const first = addVersion({}, dataset(), [], { dependencies: { columnIds: ['score'] }, recordId: 'a', limit: 100 });
  assert.equal(first.versions[first.key].reduced, true);
  const cards = [card('a', first.key)];
  const both = addVersion(first.versions, dataset(), cards, { dependencies: { columnIds: ['note'] }, recordId: 'b', limit: 100 });
  assert.equal(both.key, first.key);
  assert.deepEqual(creationDataset(card('b', both.key), both.versions).dataset.variables.map((v) => v.id), ['score', 'note']);
  const whole = addVersion(first.versions, dataset(), cards, { dependencies: { datasetWide: true, columnIds: [] }, recordId: 'c', limit: 100 });
  assert.equal(whole.versions[whole.key].reduced, false);
});

test('a reduced version keeps the names of the rows and what the file said of the cells that stay', () => {
  const whole = dataset();
  whole.rows[0] = { ...whole.rows[0], __sourceRowName: 'Mazda', __importMeta: { score: { missingTag: 'a' }, other: { missingTag: 'b' } } };
  const { rows } = reduceToColumns(whole, ['score']);
  assert.deepEqual(rows[0], { __rowId: 'r0', Score: 1, __sourceRowName: 'Mazda', __importMeta: { score: { missingTag: 'a' } } });
  assert.deepEqual(Object.keys(rows[1]), ['__rowId', 'Score']);
});
