// The names of the columns in a result, as they are in the data (src/services/result-names.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import * as rs from '@numero-uno-jpn/rstats';
import { format } from '@numero-uno-jpn/rstats/format';
import * as multivariate from '@numero-uno-jpn/rstats/multivariate';
import { multipleCorrespondence } from '../src/analyses/multivariate/multiple-correspondence.js';
import { withPlainNames } from '../src/services/result-names.js';


test('texts and keys get the names of the data; numbers and other words stay, and what was given is not changed', () => {
  const numbers = [1, 2, 3];
  const given = { formula: '体重_x20__x28_kg_x29_ ~ factor(group)', xlevels: { '体重_x20__x5b_kg_x5d_': ['a'] }, numbers, note: 'v3 x_20_ _xyz_' };
  given.self = given;
  const named = withPlainNames(given);
  assert.equal(named.formula, '体重 (kg) ~ factor(group)');
  assert.deepEqual(named.xlevels, { '体重 [kg]': ['a'] });
  assert.equal(named.numbers, numbers);
  assert.equal(named.note, given.note);
  assert.equal(named.self, named);
  assert.equal(given.formula, '体重_x20__x28_kg_x29_ ~ factor(group)');
});

test('the output of rStats.js has the names, with the numbers it had', () => {
  const data = { 体重_x20__x28_kg_x29_: [1, 3, 2, 5, 4, 6, 8], group: ['a', 'b', 'a', 'b', 'a', 'b', 'b'], v3: [2, 1, 4, 3, 6, 5, 9] };
  const fit = rs.lm('体重_x20__x28_kg_x29_ ~ factor(group) + v3', data);
  const [before, after] = [format(fit), format(withPlainNames(fit))];
  assert.match(after, /体重 \(kg\) ~ factor\(group\) \+ v3/);
  assert.doesNotMatch(after, /_x[0-9a-f]+_/);
  const numbersOf = (text) => text.replace(/_x[0-9a-f]+_/g, '').match(/-?\d+\.\d+(e-?\d+)?/g);
  assert.deepEqual(numbersOf(after), numbersOf(before));
});

test('a multiple correspondence analysis names the chosen columns, not the first ones of the data', () => {
  const dataset = { variables: ['a', 'b', 'c'].map((name) => ({ id: name, name })), rows: ['xpm', 'yqn', 'xqm', 'ypn', 'xpn'].map(([a, b, c]) => ({ a, b, c })) };
  const result = multipleCorrespondence(dataset, { variables: ['c', 'b'], supplementary: ['a'], lambda: 'indicator', dimensions: 1 }, { multivariate });
  assert.deepEqual(result.values.colnames, ['c', 'b', 'a']);
  assert.deepEqual(result.mca.categories.map(({ variable, level }) => variable + level), ['cm', 'cn', 'bp', 'bq', 'ax', 'ay']);
});
