import test from 'node:test';
import assert from 'node:assert/strict';
import { compareAnalysisResults } from '../src/services/analysis-comparison.js';

test('identical structured results compare as equivalent', () => {
  const result = { statistic: 2.4, pValue: 0.03, groups: [{ name: 'A', mean: 10 }] };
  const comparison = compareAnalysisResults(result, structuredClone(result), { comparedAt: '2026-12-13T00:00:00.000Z' });
  assert.equal(comparison.equivalent, true);
  assert.equal(comparison.differenceCount, 0);
  assert.deepEqual(comparison.differences, []);
});

test('numeric, structural, and type differences are reported with exact paths', () => {
  const comparison = compareAnalysisResults(
    { statistic: 2, pValue: 0.04, rows: [1, 2], note: 'old' },
    { statistic: 2.5, pValue: 0.04, rows: [1, 3, 4], note: null },
  );
  assert.equal(comparison.equivalent, false);
  assert.equal(comparison.differenceCount, 4);
  assert.deepEqual(comparison.differences.map((item) => item.path), [
    'result.note', 'result.rows.length', 'result.rows[1]', 'result.statistic',
  ]);
  const statistic = comparison.differences.find((item) => item.path === 'result.statistic');
  assert.equal(statistic.absoluteDifference, 0.5);
  assert.equal(statistic.relativeDifference, 0.25);
});

test('missing object fields and array length changes are explicit', () => {
  const comparison = compareAnalysisResults({ a: 1 }, { b: 2 });
  assert.equal(comparison.differenceCount, 2);
  assert.deepEqual(comparison.differences.map((item) => item.kind), ['presence', 'presence']);
});

test('difference output is bounded while the total count remains exact', () => {
  const before = Array.from({ length: 20 }, (_, i) => i);
  const after = before.map((value) => value + 1);
  const comparison = compareAnalysisResults(before, after, { maxDifferences: 5 });
  assert.equal(comparison.differenceCount, 20);
  assert.equal(comparison.differences.length, 5);
  assert.equal(comparison.truncated, true);
});

test('comparison validates arguments', () => {
  assert.throws(() => compareAnalysisResults(undefined, {}), /Both saved and current/);
  assert.throws(() => compareAnalysisResults({}, {}, { maxDifferences: 0 }), /positive integer/);
});
