import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAnalysisDataset, isUserMissing, orderedLevels } from '../src/services/data-definitions.js';
import { validateDataset } from '../src/data/validation.js';

const dataset = (extra = {}) => ({
  id: 'd1',
  revision: 3,
  variables: [
    { id: 'age', name: 'age', type: 'number', role: 'continuous', missingCodes: ['-99'], missingRange: { low: 900, high: 999 } },
    { id: 'severity', name: 'severity', type: 'text', role: 'ordinal', levels: ['Low', 'Medium', 'High'], missingCodes: ['不明'] },
  ],
  rows: [
    { __rowId: 'r1', age: 45, severity: 'High' },
    { __rowId: 'r2', age: -99, severity: 'Low' },
    { __rowId: 'r3', age: 950, severity: '不明' },
    { __rowId: 'r4', age: 30, severity: 'Medium' },
    { __rowId: 'r5', age: null, severity: 'Severe' },
  ],
  ...extra,
});

test('user-missing codes and ranges', () => {
  const [age, severity] = dataset().variables;
  assert.equal(isUserMissing(age, -99), true);
  assert.equal(isUserMissing(age, '-99'), true);
  assert.equal(isUserMissing(age, 950), true);
  assert.equal(isUserMissing(age, 45), false);
  assert.equal(isUserMissing(age, null), false);
  assert.equal(isUserMissing(severity, ' 不明 '), true);
  assert.equal(isUserMissing(severity, 'Low'), false);
});

test('levels keep the defined order, then unlisted values by their characters', () => {
  const [, severity] = dataset().variables;
  assert.deepEqual(orderedLevels(severity, ['High', 'Low', 'Severe', 'High']), ['Low', 'High', 'Severe']);
  assert.deepEqual(orderedLevels(severity, ['High', 'Low'], { includeUnobserved: true }), ['Low', 'Medium', 'High']);
  assert.deepEqual(orderedLevels({}, ['b', 'a', '', null, 'b']), ['a', 'b']);
});

test('analysis dataset: user-missing values become null without touching the source rows', () => {
  const source = dataset();
  const { dataset: analysed, info } = buildAnalysisDataset(source);
  assert.deepEqual(analysed.rows.map((row) => row.age), [45, null, null, 30, null]);
  assert.deepEqual(analysed.rows.map((row) => row.severity), ['High', 'Low', null, 'Medium', 'Severe']);
  assert.deepEqual(source.rows.map((row) => row.age), [45, -99, 950, 30, null]);
  assert.deepEqual(info.userMissingCounts, { age: 2, severity: 1 });
  assert.equal(info.includedRows, 5);
  assert.equal(buildAnalysisDataset(source), buildAnalysisDataset(source), 'cached per dataset object');
});

test('analysis dataset: the row filter sees the values after missing coding', () => {
  const { dataset: analysed, info } = buildAnalysisDataset(dataset({ rowFilter: { expression: 'age > 0 & severity != "Low"' } }));
  assert.deepEqual(analysed.rows.map((row) => row.__rowId), ['r1', 'r4']);
  assert.deepEqual(info, {
    totalRows: 5, includedRows: 2, excludedByFilter: 3, filterExpression: 'age > 0 & severity != "Low"',
    filterColumns: ['age', 'severity'], userMissingCounts: { age: 2, severity: 1 },
  });
});

test('an invalid filter throws instead of silently using all rows', () => {
  assert.throws(() => buildAnalysisDataset(dataset({ rowFilter: { expression: 'weight > 1' } })), { code: 'unknownColumn' });
});

test('validation accepts user-missing text in numeric columns and checks the definitions', () => {
  const valid = dataset({ rowFilter: { expression: 'age > 1' } });
  valid.variables[0].missingCodes = ['-99', '不明'];
  valid.rows[1].age = '不明';
  assert.deepEqual(validateDataset(valid), []);
  const invalid = dataset({ rowFilter: { expression: 3 } });
  invalid.variables[0].missingRange = { low: 5, high: 1 };
  invalid.variables[1].levels = ['Low', 'Low'];
  invalid.variables[1].missingCodes = [9];
  assert.equal(validateDataset(invalid).length, 4);
});

test('levelComparator puts defined levels first, in order, then the fallback order', async () => {
  const { levelComparator } = await import('../src/services/data-definitions.js');
  const fallback = (a, b) => String(a).localeCompare(String(b));
  assert.deepEqual(['b', 'z', 'High', 'a', 'Low'].sort(levelComparator(['Low', 'High'], fallback)), ['Low', 'High', 'a', 'b', 'z']);
  assert.deepEqual([3, 1, 2].sort(levelComparator(['2'], (a, b) => a - b)), [2, 1, 3]);
  assert.deepEqual([3, 1, 2].sort(levelComparator(null, (a, b) => a - b)), [1, 2, 3]);
});

test('a range of missing values without ends is refused: it does not mean 0', () => {
  for (const missingRange of [{ low: null, high: null }, { low: '', high: ' ' }, {}]) {
    const invalid = dataset();
    invalid.variables[0].missingRange = missingRange;
    assert.equal(validateDataset(invalid).length, 1, JSON.stringify(missingRange));
  }
  const text = dataset();
  text.variables[0].missingRange = { low: '-99', high: '-90' };
  assert.deepEqual(validateDataset(text), []);
});
