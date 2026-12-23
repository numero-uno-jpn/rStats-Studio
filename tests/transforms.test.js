import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '@numero-uno-jpn/rstats';
import { computeDerived } from '../src/services/transforms/derived-columns.js';
import { similarValues, suggestBreaks } from '../src/services/transforms/operations.js';

// Expected values: R 4.5.2 (scale, sd, rank, cut, quantile, log10, pmin).
const x = [3, 1.5, null, 40, 40, 60, 12.25, 0, 75];
const table = (values, extra = {}) => ({ variables: [{ id: 'x', name: 'x', type: 'number', role: 'continuous', ...extra }], rows: values.map((value) => ({ x: value })) });
const make = (op, params, dataset = table(x)) => computeDerived({ op, sources: ['x'], params }, dataset, core);
function near(actual, expected) {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, i) => (expected[i] === null ? assert.equal(value, null) : assert.ok(Math.abs(value - expected[i]) < 1e-9, `${i}: ${value} ≠ ${expected[i]}`)));
}
const Z = [-0.896555721929, -0.948342334026, null, 0.380847376463, 0.380847376463, 1.071335537756, -0.577204947331, -1.000128946123, 1.589201658726];

test('numbers: the same values as R', () => {
  near(make('number', { fn: 'log10', add: 1 }).values, [0.602059991328, 0.397940008672, null, 1.61278385672, 1.61278385672, 1.785329835011, 1.122215878273, 0, 1.880813592281]);
  near(make('number', { fn: 'standardize' }).values, Z);
  near(make('number', { fn: 'center' }).values, [-25.96875, -27.46875, null, 11.03125, 11.03125, 31.03125, -16.71875, -28.96875, 46.03125]);
  near(make('number', { fn: 'divideSd' }).values, [0.103573224194, 0.051786612097, null, 1.380976322586, 1.380976322586, 2.071464483879, 0.422923998792, 0, 2.589330604849]);
  near(make('number', { fn: 'rank' }).values, [3, 2, null, 5.5, 5.5, 7, 4, 1, 8]);
  near(make('number', { fn: 'timeUnit', from: 'years', to: 'months' }).values.slice(0, 2), [36, 18]);
});

test('values that cannot be used are missing, counted, with examples', () => {
  const result = make('number', { fn: 'log10' });
  assert.equal(result.values[7], null);
  assert.deepEqual(result.lost, { count: 1, examples: ['0'] });
  assert.deepEqual(make('number', { fn: 'standardize' }, table([5, 5, 5])).values, [null, null, null]);
  assert.deepEqual(make('number', { fn: 'square' }, table([2, -99], { missingCodes: [-99] })).values, [4, null]);
});

test('groups: a value equal to a cut point goes where the setting says, as cut() does', () => {
  const at = (closed) => make('cut', { breaks: [40, 60], labels: ['1', '2', '3'], closed });
  assert.deepEqual(at('left').values, ['1', '1', null, '2', '2', '3', '1', '1', '3']);
  assert.deepEqual(at('right').values, ['1', '1', null, '1', '1', '2', '1', '1', '3']);
  assert.deepEqual([at('left').role, at('left').levels], ['ordinal', ['1', '2', '3']]);
});

test('cut points suggested from the data', () => {
  // R's quantiles are 6.0833 and 40, the median is 26.125: the shortest numbers that divide the values in the same way.
  near(suggestBreaks(x, 'count', 3, core), [6, 40]);
  near(suggestBreaks(x, 'median', 3, core), [26]);
  near(suggestBreaks([1.24, 1.25, 1.26, 1.27], 'median', 2, core), [1.26]);
  near(suggestBreaks([1.24, 1.25, 1.26, 1.27], 'median', 2, core, 'right'), [1.25]);
  near(suggestBreaks(x, 'width', 3, core), [25, 50]);
  near(suggestBreaks(x, 'sd', 3, core), [0.004, 57.934]);
  assert.deepEqual(suggestBreaks([4, 4, 4], 'count', 3, core), []);
  assert.deepEqual(suggestBreaks([1, 1, 1, 1, 9], 'count', 4, core), [9]); // no empty group below 1
  assert.deepEqual(suggestBreaks([1, 1, 1, 1, 9], 'count', 4, core, 'right'), [1]);
});

test('values replaced: joined, missing, the rest', () => {
  const dataset = { variables: [{ id: 'x', name: 'x', type: 'text', role: 'ordinal', levels: ['low', 'mid', 'high'] }], rows: ['high', 'low', 'mid', null, 'new'].map((value) => ({ x: value })) };
  const joined = make('recode', { map: { low: 'not high', mid: 'not high' }, others: 'keep' }, dataset);
  assert.deepEqual(joined.values, ['high', 'not high', 'not high', null, 'new']);
  assert.deepEqual(joined.levels.slice(0, 2), ['not high', 'high']);
  assert.equal(joined.role, 'ordinal');
  assert.deepEqual(make('recode', { map: { low: null }, others: 'value', otherValue: 'x' }, dataset).values, ['x', null, 'x', null, 'x']);
  const numbers = make('recode', { map: { low: '0', mid: '1', high: '2' }, others: 'missing', numeric: true }, dataset);
  assert.deepEqual([numbers.values, numbers.type], [[2, 0, 1, null, null], 'integer']);
  assert.deepEqual(similarValues([{ value: 'Yes', count: 1 }, { value: 'yes ', count: 3 }, { value: 'ｙｅｓ', count: 2 }, { value: 'no', count: 1 }]), [['yes ', 'ｙｅｓ', 'Yes']]);
});

test('expressions: whole-column functions leave missing values out', () => {
  near(make('expression', { expression: '(x - mean(x)) / sd(x)' }).values, Z);
  near(make('expression', { expression: 'pmin(x, 20)' }).values, [3, 1.5, null, 20, 20, 20, 12.25, 0, 20]);
});
