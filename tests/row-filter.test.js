import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRowFilter, compileRowFilter, parseRowFilter, quoteColumnName, RowFilterError } from '../src/services/row-filter.js';

const variables = [
  { name: 'age', type: 'number' },
  { name: 'group', type: 'text' },
  { name: '年齢 (歳)', type: 'integer' },
  { name: 'code', type: 'text' },
];
const rows = [
  { age: 45, group: 'Treatment', '年齢 (歳)': 45, code: '10' },
  { age: 38, group: 'Control', '年齢 (歳)': 38, code: '9' },
  { age: null, group: 'Treatment', '年齢 (歳)': null, code: '' },
  { age: 70, group: '', '年齢 (歳)': 70, code: 'x' },
];
const keep = (expression) => applyRowFilter(rows, variables, expression).rows.map((row) => rows.indexOf(row));

test('comparisons, logic and backtick names follow dplyr::filter', () => {
  assert.deepEqual(keep('age >= 40 & group == "Treatment"'), [0]);
  assert.deepEqual(keep('age >= 40 | group == "Control"'), [0, 1, 3]);
  assert.deepEqual(keep('`年齢 (歳)` < 65'), [0, 1]);
  assert.deepEqual(keep("group != 'Control'"), [0, 2]);
  assert.deepEqual(keep('!(age > 40)'), [1]);
  assert.deepEqual(keep('age / 2 > 20 && age - 1 < 60'), [0]);
});

test('missing values: comparisons are NA, NA rows are dropped, three-valued logic', () => {
  assert.deepEqual(keep('age > 0'), [0, 1, 3]);
  assert.deepEqual(keep('is.na(age)'), [2]);
  assert.deepEqual(keep('!is.na(age) & !is.na(group)'), [0, 1]);
  // FALSE & NA is FALSE; TRUE | NA is TRUE.
  assert.deepEqual(keep('group == "Control" & age > 0'), [1]);
  assert.deepEqual(keep('group == "Treatment" | age > 60'), [0, 2, 3]);
});

test('%in% with c(), numbers read from text, and constants', () => {
  assert.deepEqual(keep('group %in% c("Control", "Treatment")'), [0, 1, 2]);
  assert.deepEqual(keep('age %in% c(38, 70)'), [1, 3]);
  assert.deepEqual(keep('code < 10'), [1]);
  assert.deepEqual(keep('TRUE'), [0, 1, 2, 3]);
  assert.deepEqual(keep('NA'), []);
});

test('referenced columns are reported for dependency tracking', () => {
  assert.deepEqual(parseRowFilter('age > 1 & `年齢 (歳)` < 3 | is.na(age)').columns, ['age', '年齢 (歳)']);
  assert.deepEqual(compileRowFilter('group == "A"', variables).columns, ['group']);
});

test('errors carry a code and the position of the problem', () => {
  const failure = (expression) => {
    try { compileRowFilter(expression, variables); } catch (error) { assert.ok(error instanceof RowFilterError); return [error.code, error.position]; }
    return null;
  };
  assert.deepEqual(failure('age >= '), ['unexpectedEnd', 7]);
  assert.deepEqual(failure('age > 1 &'), ['unexpectedEnd', 9]);
  assert.deepEqual(failure('(age > 1'), ['expectedClosingParenthesis', 8]);
  assert.deepEqual(failure('group == "A'), ['unterminatedString', 9]);
  assert.deepEqual(failure('weight > 1'), ['unknownColumn', 0]);
  assert.deepEqual(failure('age > 1 & `体重` > 2'), ['unknownColumn', 10]);
  assert.deepEqual(failure('mean(age) > 1'), ['unknownFunction', 0]);
  assert.deepEqual(failure('1 < age < 3'), ['chainedComparison', 8]);
  assert.deepEqual(failure('age > 1 ; 2'), ['unexpectedCharacter', 8]);
  assert.deepEqual(failure('   '), ['empty', 0]);
  assert.throws(() => applyRowFilter(rows, variables, 'group'), { code: 'notLogical' });
  assert.throws(() => applyRowFilter(rows, variables, 'group + 1 > 2'), { code: 'notNumeric' });
});

test('column names are quoted only when needed', () => {
  assert.equal(quoteColumnName('age'), 'age');
  assert.equal(quoteColumnName('follow.up'), 'follow.up');
  assert.equal(quoteColumnName('年齢 (歳)'), '`年齢 (歳)`');
  assert.equal(quoteColumnName('2nd'), '`2nd`');
  assert.equal(quoteColumnName('NA'), '`NA`');
});

test('row expressions compute values with arithmetic, functions and ifelse', async () => {
  const { compileRowExpression } = await import('../src/services/row-filter.js');
  const variables = [{ name: 'w', type: 'number' }, { name: 'h', type: 'number' }, { name: 'g', type: 'text' }, { name: 's', type: 'text' }];
  const bmi = compileRowExpression('round(w / (h * h), 1)', variables);
  assert.deepEqual(bmi.columns, ['w', 'h']);
  assert.equal(bmi.value({ w: 70, h: 1.75 }), 22.9);
  assert.equal(bmi.value({ w: null, h: 1.75 }), null);
  assert.equal(compileRowExpression('log(w)', variables).value({ w: 0 }), null);
  assert.equal(compileRowExpression('sqrt(abs(w))', variables).value({ w: -16 }), 4);
  assert.equal(compileRowExpression('ifelse(w >= 65, "old", "young")', variables).value({ w: 70 }), 'old');
  assert.equal(compileRowExpression('ifelse(w >= 65, "old", "young")', variables).value({ w: null }), null);
  assert.equal(compileRowExpression('as.numeric(s)', variables).value({ s: '3.5' }), 3.5);
  assert.equal(compileRowExpression('as.numeric(s)', variables).value({ s: 'x' }), null);
  assert.equal(compileRowExpression('g == "A"', variables).value({ g: 'A' }), true);
  assert.throws(() => compileRowExpression('ifelse(w)', variables), (error) => error.code === 'wrongArgumentCount');
  assert.throws(() => compileRowExpression('mean(w)', variables), (error) => error.code === 'unknownFunction');
});

test('powers and signs bind as in R', async () => {
  const { compileRowExpression } = await import('../src/services/row-filter.js');
  const value = (expression) => compileRowExpression(expression, variables).value(rows[0]);
  assert.deepEqual(['-2^2', '2^3^2', '2^-1', '-2^-2', '2*3^2', 'floor(-1.5)', 'ceiling(-1.5)'].map(value), [-4, 512, 0.5, -0.25, 18, -2, -1]);
});
