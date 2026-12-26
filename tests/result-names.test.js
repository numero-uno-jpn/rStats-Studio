// The names of the columns in a result, instead of v1, v2, … (src/services/result-names.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import * as rs from '@numero-uno-jpn/rstats';
import { format } from '@numero-uno-jpn/rstats/format';
import * as multivariate from '@numero-uno-jpn/rstats/multivariate';
import { multipleCorrespondence } from '../src/analyses/multivariate/multiple-correspondence.js';
import { columnLevels, columnNames, hasShortNames, shortNames, withColumnNames } from '../src/services/result-names.js';

const variables = ['体重 (kg)', 'group', 'visit'].map((name) => ({ id: name, name }));
const columns = new Map(variables.map((variable, index) => [index + 1, variable]));
const names = columnNames(columns);

test('texts and keys get the names; numbers and other words stay', () => {
  const numbers = [1, 2, 3];
  const given = { formula: 'v1 ~ factor(v2) + v3', xlevels: { 'factor(v2)': ['a', 'b'] }, coefNames: ['(Intercept)', 'factor(v2)b', 'after_v3'], numbers, note: 'v10 vv1 x.v1 v1x' };
  given.self = given;
  const named = withColumnNames(given, names);
  assert.equal(named.formula, '体重 (kg) ~ factor(group) + visit');
  assert.deepEqual(named.xlevels, { 'factor(group)': ['a', 'b'] });
  assert.deepEqual(named.coefNames, ['(Intercept)', 'factor(group)b', 'after_visit']);
  assert.equal(named.numbers, numbers);
  assert.equal(named.note, 'v10 vv1 x.v1 v1x');
  assert.equal(named.self, named);
  assert.equal(given.formula, 'v1 ~ factor(v2) + v3');
});

test('a category that reads v3 is not taken for the third column', () => {
  const kept = columnNames(columns, [{ visit: 'v3' }, { visit: 'v1' }]);
  assert.deepEqual([...kept.keys()], [2]);
  assert.equal(withColumnNames('factor(v2)v3', kept), 'factor(group)v3');
});

test('the output of rStats.js has the names, with the numbers it had', () => {
  const data = { v1: [1, 3, 2, 5, 4, 6, 8], v2: ['a', 'b', 'a', 'b', 'a', 'b', 'b'], v3: [2, 1, 4, 3, 6, 5, 9] };
  const fit = rs.lm('v1 ~ factor(v2) + v3', data);
  const [before, after] = [format(fit), format(withColumnNames(fit, names))];
  assert.match(after, /体重 \(kg\) ~ factor\(group\) \+ visit/);
  assert.doesNotMatch(after, /\bv\d\b/);
  const numbersOf = (text) => text.match(/-?\d+\.\d+(e-?\d+)?/g);
  assert.deepEqual(numbersOf(after), numbersOf(before));
});

test('a category joined to the short name of its column gets the name too; anything else stays', () => {
  const levels = columnLevels(columns, [{ group: 'new' }, { group: 'new drug' }, { group: 'old', visit: 3 }]);
  const named = (text) => withColumnNames(text, names, { levels });
  assert.equal(named('v2new'), 'group=new');
  assert.equal(named('v2new drug:v3'), 'group=new drug:visit');
  assert.equal(named('v2newer v2x v3new'), 'v2newer v2x v3new');
  assert.equal(named('factor(v2)new'), 'factor(group)new');
});

test('a multiple correspondence analysis names the chosen columns, not the first ones of the data', () => {
  const dataset = { variables: ['a', 'b', 'c'].map((name) => ({ id: name, name })), rows: ['xpm', 'yqn', 'xqm', 'ypn', 'xpn'].map(([a, b, c]) => ({ a, b, c })) };
  const result = multipleCorrespondence(dataset, { variables: ['c', 'b'], supplementary: ['a'], lambda: 'indicator', dimensions: 1 }, { multivariate });
  assert.deepEqual(result.values.colnames, ['c', 'b', 'a']);
  assert.deepEqual(result.mca.categories.map(({ variable, level }) => variable + level), ['cm', 'cn', 'bp', 'bq', 'ax', 'ay']);
  assert.equal(hasShortNames('multivariate', result), false);
  // A result saved with the short names: they count the chosen columns.
  const saved = { section: 'multivariate', result: { ...result, values: { ...result.values, colnames: ['v1', 'v2', 'v3'] } }, options: { multivariateMcaVariables: ['c', 'b'], multivariateMcaSupplementary: ['a'] }, inputSnapshot: { dataset } };
  assert.deepEqual(shortNames(saved, 'v1 v2 v3').map(({ short, name }) => short + name), ['v1c', 'v2b', 'v3a']);
});
