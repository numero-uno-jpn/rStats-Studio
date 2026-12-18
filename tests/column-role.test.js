import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultNumericRole } from '../src/services/column-role.js';
import { makeVariables } from '../src/services/rstats-io.js';

// The rule of ReactiveStat (analyzeData): continuous when (distinct / non-empty >= 0.5 or distinct >= 10) and
// at least 90 % of the non-empty values are numbers.
test('many distinct values: continuous; few: categorical (nominal)', () => {
  assert.equal(defaultNumericRole([1.2, 3.4, 2.2, 5.1, 4.4]), 'continuous', 'all distinct');
  assert.equal(defaultNumericRole([0, 1, 1, 0, 1, 0, 1, 1]), 'nominal', 'a 0/1 code');
  assert.equal(defaultNumericRole([1, 2, 3, 1, 2, 3, 1, 2, 3, 1]), 'nominal', '3 codes in 10 rows');
  // 10 distinct values make a column continuous even when they repeat a lot.
  const tenLevels = Array.from({ length: 100 }, (_, index) => index % 10);
  assert.equal(defaultNumericRole(tenLevels), 'continuous');
  assert.equal(defaultNumericRole(Array.from({ length: 100 }, (_, index) => index % 9)), 'nominal', '9 distinct in 100 rows');
  // Half of the values distinct is enough.
  assert.equal(defaultNumericRole([1, 2, 3, 4, 1, 2, 3, 4]), 'continuous', '4 distinct of 8 = 0.5');
  assert.equal(defaultNumericRole([1, 2, 3, 1, 2, 3, 1, 2, 3]), 'nominal', '3 distinct of 9 < 0.5');
});

test('missing values do not count; fewer than 90 % numbers is categorical; no values is continuous', () => {
  assert.equal(defaultNumericRole([1.5, null, '', NaN, 2.5, 3.5]), 'continuous');
  assert.equal(defaultNumericRole(['1.1', '2.2', '3.3', '4.4', '5.5', '6.6', '7.7', '8.8', 'a', 'b']), 'nominal', '80 % numbers');
  assert.equal(defaultNumericRole([]), 'continuous');
  assert.equal(defaultNumericRole([null, null]), 'continuous');
});

test('imported numeric columns get the default role from their values', () => {
  const parsed = {
    columns: [{ name: 'age', type: 'numeric' }, { name: 'sex', type: 'integer' }, { name: 'name', type: 'character' }],
    data: { age: [34, 51, 47, 29, 62, 38], sex: [1, 2, 2, 1, 1, 2], name: ['a', 'b', 'c', 'd', 'e', 'f'] },
  };
  const roles = Object.fromEntries(makeVariables(parsed, 'delimited').map((variable) => [variable.name, [variable.type, variable.role]]));
  assert.deepEqual(roles, { age: ['integer', 'continuous'], sex: ['integer', 'nominal'], name: ['text', 'nominal'] });
});
