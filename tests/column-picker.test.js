import assert from 'node:assert/strict';
import test from 'node:test';
import { COLUMN_KINDS, columnCandidates, columnCountProblem } from '../src/services/column-candidates.js';
import { columnDistribution, distributionOf, statisticsLines } from '../src/services/column-distribution.js';
import { COLUMN_PICKER_LOCALES, columnCountText, columnPickerLabel, columnPickerTexts } from '../src/i18n/column-picker.js';

const column = (name, type, values, role = 'nominal') => ({ variable: { id: name, name, type, role }, values });
const dataset = (...columns) => ({
  revision: 1, variables: columns.map(({ variable }) => variable),
  rows: columns[0].values.map((_, row) => Object.fromEntries(columns.map(({ variable, values }) => [variable.name, values[row]]))),
});
const data = dataset(
  column('q1', 'integer', [1, 2, 3, 5, null]), column('age', 'number', [31.5, 40, 52, 61, 29], 'continuous'),
  column('crp', 'string', ['<0.01', '0.4', '1.2', '0.9', '0.3']), column('sex', 'string', ['F', 'M', 'F', 'M', 'F']),
  column('code', 'string', ['1', '2', '1', '2', '3']), column('visit', 'date', ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05']),
  column('pid', 'integer', [1, 2, 3, 4, 5], 'id'), column('blank', 'number', [null, '', null, null, null], 'continuous'),
);

test('fields that need numbers offer coded answers, and say why the other columns are left out', () => {
  const { candidates, left } = columnCandidates(data, 'items');
  assert.deepEqual(candidates.map((variable) => variable.id), ['q1', 'age']);
  assert.deepEqual(Object.fromEntries(left.map(({ variable, reason }) => [variable.id, reason])),
    { crp: 'mixed', sex: 'text', code: 'numbersAsText', visit: 'date', pid: 'identifier', blank: 'empty' });
  assert.equal(left[0].example, '<0.01');
});

test('the number of columns: too few, too many, and an optional field left empty', () => {
  assert.deepEqual(columnCountProblem(1, { min: 2, required: true }), { code: 'tooFew', count: 1 });
  assert.deepEqual(columnCountProblem(3, { min: 2, max: 2 }), { code: 'tooMany', count: 1 });
  assert.deepEqual(columnCountProblem(0, { required: true }), { code: 'tooFew', count: 1 });
  assert.equal(columnCountProblem(0, { min: 2 }), null);
  assert.equal(columnCountProblem(2, { min: 2, max: 2, required: true }), null);
});

test('every text is there in the eight languages with the same placeholders', () => {
  const marks = (text) => [...text.matchAll(/\{\w+\}/g)].map(([mark]) => mark).sort().join();
  for (const [key, texts] of Object.entries(columnPickerTexts)) {
    assert.equal(texts.length, COLUMN_PICKER_LOCALES.length, key);
    for (const text of texts) assert.ok(text && marks(text) === marks(texts[0]), `${key}: ${text}`);
  }
  for (const kind of Object.keys(COLUMN_KINDS)) assert.ok(columnPickerTexts['kind.' + kind], kind);
  assert.equal(columnCountText(columnPickerLabel('ja'), { min: 2 }), '2 列以上');
  assert.equal(columnCountText(columnPickerLabel('ja'), { min: 2, max: 2 }), 'ちょうど 2 列');
});

test('the statistics of a column are calculated once per state of the data', async () => {
  const [q1, age] = data.variables;
  const first = columnDistribution(data, age);
  assert.equal(columnDistribution(data, age), first);
  assert.notEqual(columnDistribution({ ...data, revision: 2 }, age), first);
  const { stats } = await first;
  assert.deepEqual([stats.n, stats.missing, Math.round(stats.mean * 10) / 10, stats.median], [5, 0, 42.7, 40]);
  assert.equal(statisticsLines(stats, (key) => key, 'en').length, 3);
  const answers = await distributionOf({ values: data.rows.map((row) => row.q1), kind: 'categorical', variable: q1 });
  assert.deepEqual([answers.stats.n, answers.stats.missing, answers.stats.levels], [4, 1, 4]);
});
