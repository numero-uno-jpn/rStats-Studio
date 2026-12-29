import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRowFilter, compileRowFilter, followNames, parseRowFilter, quoteColumnName, quoteText, RowFilterError } from '../src/services/row-filter.js';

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
  for (const text of ['plain', 'say "no"', "it's", `He said "it's fine"`, 'C:\\data', '"C:\\data"']) {
    assert.equal(applyRowFilter([{ code: text }], variables, 'code == ' + quoteText(text)).rows.length, 1, text);
  }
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

test('column names are read without backticks, the longest first', async () => {
  const { columnText, readColumns, renameInExpression } = await import('../src/services/row-filter.js');
  assert.deepEqual(keep('年齢 (歳) < 65'), [0, 1]);
  assert.deepEqual(keep('年齢　（歳） < 65 & group == "Control"'), [1], 'typed in full width');
  assert.deepEqual(keep('is.na(年齢 (歳)) | 年齢 (歳) - 1 > 60'), [2, 3]);
  const names = ['年齢', '年齢 (歳)', '2回目', '前', '後', '前-後', 'HbA1c-2', '1', 'T', 'log', 'sex', 'Q1 良い?'].map((name) => ({ name }));
  const read = (expression) => readColumns(expression, names).columns.map(({ name }) => name);
  assert.deepEqual(read('年齢 (歳) > 3 & 年齢 > 2 | 2回目 == 1'), ['年齢 (歳)', '年齢', '2回目']);
  assert.deepEqual(read('Q1 良い? == "sex" & HbA1c-2 > T'), ['Q1 良い?', 'HbA1c-2', 'T'], 'texts, numbers and constants are no columns, but T is one where the data have it');
  assert.deepEqual(read('log(前) > log'), ['前', 'log']);
  assert.deepEqual(read('年齢層 > 1'), [], 'a part of a longer word is no column');
  // What could already be read as a calculation stays one, and is reported.
  assert.deepEqual(readColumns('前-後 > 0', names), { columns: [{ start: 0, end: 1, name: '前' }, { start: 2, end: 3, name: '後' }], calculations: ['前-後'] });
  assert.deepEqual(read('`前-後` > 0'), ['前-後']);
  // Also while it is being written.
  assert.deepEqual(read('年齢 (歳) > "あ'), ['年齢 (歳)']);
  assert.equal(columnText({ name: '年齢 (歳)' }, names), '年齢 (歳)');
  assert.equal(columnText({ name: '前-後' }, names), '`前-後`');
  assert.equal(columnText({ name: '1' }, names), '`1`');
  assert.equal(quoteColumnName('年齢'), '年齢');
  assert.equal(renameInExpression('年齢 (歳) + 年齢', '年齢 (歳)', '満年齢 [年]', names), '満年齢 [年] + 年齢');
  // The names of a file are changed on import and kept as labels, which the app shows: both are read.
  const imported = [{ name: '年齢..歳.', label: '年齢 (歳)' }, { name: 'x', label: 'y' }, { name: 'y', label: 'y' }];
  assert.deepEqual(readColumns('年齢 (歳) > 年齢..歳. + `年齢 (歳)` + y', imported).columns.map(({ name }) => name), ['年齢..歳.', '年齢..歳.', '年齢..歳.', 'y']);
  assert.equal(columnText(imported[0], imported), '年齢 (歳)');
  assert.equal(columnText(imported[1], imported), 'x', 'a label two columns share names neither');
  assert.equal(renameInExpression('年齢 (歳) * 2', '年齢..歳.', 'age', imported), 'age * 2');
});

test('what a Japanese keyboard types is read as the ordinary signs', async () => {
  const { columnText, compileRowFilter, readColumns } = await import('../src/services/row-filter.js');
  assert.deepEqual(keep('年齢 (歳)＜６５'), keep('年齢 (歳) < 65'));
  assert.deepEqual(keep('年齢 (歳)≧４０　＆　group＝＝“Control”'), keep('年齢 (歳) >= 40 & group == "Control"'));
  assert.deepEqual(keep('！ｉｓ．ｎａ（年齢 (歳)） ｜ group ％in％ ｃ（”Control”、’Treatment’）'), keep('!is.na(年齢 (歳)) | group %in% c("Control", "Treatment")'));
  assert.deepEqual(keep('年齢 (歳)≠65'), keep('年齢 (歳) != 65'));
  // A text in quotes stays as it is written.
  const g = [{ name: 'g', type: 'text' }];
  assert.equal(compileRowFilter('g == "Ａ＞Ｂ”"', g).test({ g: 'Ａ＞Ｂ”' }), true);
  assert.equal(compileRowFilter('g == “治療”', g).test({ g: '治療' }), true);
  assert.throws(() => compileRowFilter('g == “治療', g), (error) => error.code === 'unterminatedString');
  const names = [{ name: '体重（kg）' }, { name: 'BMI≥25' }, { name: 'BMI' }];
  assert.deepEqual(readColumns('体重(kg) > 1', names).columns.map(({ name }) => name), ['体重（kg）']);
  assert.equal(columnText(names[1], names), '`BMI≥25`');
});

test('the worksheet shows the names of the file, not descriptions or shared names', async () => {
  const { columnTitle } = await import('../src/services/column-title.js');
  const titles = (...pairs) => { const list = pairs.map(([name, label], id) => ({ id, name, label })); return list.map((item) => columnTitle(item, list)); };
  assert.deepEqual(titles(['年齢..歳.', '年齢 (歳)'], ['X2回目', '2回目'], ['Age', 'Age (years)'], ['g', 'g']), ['年齢 (歳)', '2回目', 'Age', 'g']);
  assert.deepEqual(titles(['a.b', 'a b'], ['a.b.1', 'a b']), ['a.b', 'a.b.1']);
});

test('T and F keep meaning TRUE and FALSE when a column of that name comes', () => {
  const before = [{ id: 'a', name: 'smoker', type: 'text' }];
  const after = [...before, { id: 'b', name: 'T', type: 'number' }];
  assert.equal(followNames('smoker == T | smoker == "T"', before, after), 'smoker == TRUE | smoker == "T"');
  assert.equal(followNames('smoker == T', before, [...before, { id: 'b', name: 'x', type: 'number' }]), 'smoker == T');
});

test('identifiers of 17 digits and more are ordered by their digits', () => {
  const kept = (expression, id) => compileRowFilter(expression, [{ id: 'v-id', name: 'id', type: 'text' }]).test({ id });
  assert.equal(kept('id > 9007199254740992', '9007199254740993'), true);
  assert.equal(kept('id <= 9007199254740992', '9007199254740993'), false);
  assert.equal(kept('id < 9007199254740993', '9007199254740992'), true);
  assert.equal(kept('id >= 9007199254740993', '9007199254740993'), true);
  assert.equal(kept('id > 5', '12'), true);
});

test('several values before %in% are an error, as before ==, not a condition that no row meets', () => {
  for (const expression of ['c(1, 2) %in% c(1, 2)', 'c(1, 2) == 1']) assert.throws(() => keep(expression), (error) => error instanceof RowFilterError && error.code === 'vectorNotAllowed', expression);
  assert.deepEqual(keep('age %in% c(45, 70)'), [0, 3]);
});
