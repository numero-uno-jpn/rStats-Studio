import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '@numero-uno-jpn/rstats';
import { computeDerived, refreshDerived } from '../src/services/transforms/derived-columns.js';
import { dayMonthOrder, looksLikeDates, readDate, timeBetween } from '../src/services/transforms/dates.js';
import { decimalSign, readNumber } from '../src/services/transforms/number-text.js';

function table(columns, extra = {}) {
  const names = Object.keys(columns);
  return {
    variables: names.map((name) => ({ id: name, name, type: columns[name].every((value) => value === null || typeof value === 'number') ? 'number' : 'text', role: 'nominal', ...extra[name] })),
    rows: columns[names[0]].map((_, i) => Object.fromEntries(names.map((name) => [name, columns[name][i]]))),
  };
}
const make = (dataset, op, params) => computeDerived({ op, sources: dataset.variables.map(({ id }) => id), params }, dataset, core);
const near = (actual, expected) => actual.forEach((value, i) => (expected[i] === null ? assert.equal(value, null) : assert.ok(Math.abs(value - expected[i]) < 1e-9, `${i}: ${value} ≠ ${expected[i]}`)));

test('sum and mean: reversed items, missing answers (R: rowMeans)', () => {
  const data = table({ q1: [1, 2, 5, null], q2: [5, null, 4, null], q3: [3, 4, null, null] });
  const params = { reversed: ['q2'], low: 1, high: 5 };
  near(make(data, 'total', { ...params, stat: 'mean', need: 2 }).values, [5 / 3, 3, 3.5, null]);
  near(make(data, 'total', { ...params, stat: 'sum', need: 2 }).values, [5, 9, 10.5, null]);
  assert.deepEqual(make(data, 'total', { ...params, stat: 'sum', need: 3 }).values, [5, null, null, null]);
  // A code for a missing answer is not an answer.
  const coded = table({ q1: [1, -99], q2: [2, 2] }, { q1: { missingCodes: [-99] } });
  assert.deepEqual(make(coded, 'total', { stat: 'sum', reversed: [], need: 1 }).values, [3, 4]);
});

test('combined categories keep the order of both columns (R: interaction, lex.order)', () => {
  const data = table({ sex: ['F', 'M', 'F', 'M', null], age: ['low', 'high', 'high', 'low', 'low'] }, { sex: { levels: ['M', 'F'] }, age: { levels: ['low', 'high'] } });
  const made = make(data, 'combine', { separator: '_', incomplete: 'missing' });
  assert.deepEqual(made.levels, ['M_low', 'M_high', 'F_low', 'F_high']);
  assert.deepEqual(made.values, ['F_low', 'M_high', 'F_high', 'M_low', null]);
  assert.equal(make(data, 'combine', { separator: '_', incomplete: 'join' }).values[4], 'low');
});

test('time between dates (R: lubridate::time_length)', () => {
  const pairs = [['1990-05-15', '2023-05-14', 32.9972602739726, 395.9666666666666], ['2020-12-31', '2021-01-01', 0.0027397260274, 0.0322580645161], ['2023-03-10', '2023-01-05', -0.1753424657534, -2.1612903225806]];
  for (const [a, b, years, months] of pairs) near([timeBetween(readDate(a).ms, readDate(b).ms, 'years'), timeBetween(readDate(a).ms, readDate(b).ms, 'months')], [years, months]);
  const data = table({ born: ['1990-05-15', '1990-05-14', '平成2年5月14日', '2023-02-30', null], visit: ['2023-05-14', '2023-05-14', '2023/5/14', '2023-05-14', '2023-05-14'] });
  const params = { constant: null, formats: ['auto', 'auto'], unit: 'years', method: '2-1', whole: true };
  const ages = make(data, 'dates', params);
  assert.deepEqual(ages.values, [32, 33, 33, null, null]);
  assert.deepEqual(ages.lost, { count: 1, examples: ['2023-02-30, 2023-05-14'] });
  const born = table({ born: ['1990-05-15'] });
  const against = (constant, method, unit = 'days') => make(born, 'dates', { ...params, constant, method, unit }).values[0];
  assert.equal(against('2023-05-15', '2-1', 'years'), 33);
  assert.deepEqual(['1-2', '1-2+1', '2-1', '2-1+1', 'abs', 'abs+1'].map((method) => against('1990-05-17', method)), [-2, -1, 2, 3, 2, 3]);
  assert.throws(() => against('1990-05-17', undefined), TypeError);
  // A time alone is not compared with a date.
  assert.deepEqual(make(table({ a: ['午後1時15分', '9:30'], b: ['9:30', '2023-05-01'] }), 'dates', { ...params, method: '1-2', unit: 'minutes' }).values, [225, null]);
});

test('dates: what is read, and what is left', () => {
  const day = (text, order) => { const date = readDate(text, order); return date && !date.time ? new Date(date.ms).toISOString().slice(0, 16) : date; };
  for (const text of ['2023-05-01', '2023/5/1', '2023.05.01', '20230501', '2023年5月1日(月)', '令和5年5月1日', 'R5.5.1', '1/5/2023', '1 May 2023', 'May 1, 2023', '２０２３/５/１']) assert.equal(day(text), '2023-05-01T00:00', text);
  assert.equal(day('1/5/2023', 'mdy'), '2023-01-05T00:00');
  assert.equal(day('平成元年1月8日'), '1989-01-08T00:00');
  assert.equal(day('2023-05-01 9:30 PM'), '2023-05-01T21:30');
  assert.equal(day('2023-05-01T09:30:00+09:00'), '2023-05-01T00:30');
  assert.deepEqual([day('2023-05-01 12:00+14:00'), day('2023-05-01 12:00-0930'), day('2023-05-01 12:00+05:45')], ['2023-04-30T22:00', '2023-05-01T21:30', '2023-05-01T06:15']);
  assert.deepEqual([day('12/07/04', 'ymd2'), day('04/07/12', 'dmy2'), day('07/04/69', 'mdy2'), day('2012-07-04', 'ymd2')], ['2012-07-04T00:00', '2012-07-04T00:00', '1969-07-04T00:00', '2012-07-04T00:00']);
  for (const text of ['23/05/01', '2023-13-01', '2023-02-29', '2023-05', '2023-05-01 25:00', '2023-05-01 12:00+00:99', '2023-05-01 12:00+25:00', 'n/a', '', 35, null]) assert.equal(readDate(text), null, String(text));
  assert.deepEqual([dayMonthOrder(['1/2/2023', '13/2/2023']), dayMonthOrder(['1/13/2023']), dayMonthOrder(['1/2/2023']), dayMonthOrder(['2023-01-02'])], [{ order: 'dmy' }, { order: 'mdy' }, { order: null }, null]);
  assert.deepEqual([looksLikeDates(['2023-05-01', null, '2023-05-02']), looksLikeDates([35, 41]), looksLikeDates(['Control']), looksLikeDates([null])], [true, false, false, false]);
});

test('numbers in text: one number or none', () => {
  const read = { '1,200円': 1200, '１２０': 120, 三十五: 35, '1億2,000万': 120000000, '3万5千': 35000, 二〇二三: 2023, '1.5万': 15000, '▲5%': -5, '-¥1,200': -1200, '約5kg': 5, '30m2': 30, '1.5e-3': 0.0015, '1 200': 1200 };
  for (const [text, number] of Object.entries(read)) assert.equal(readNumber(text), number, text);
  for (const text of ['<0.5', '5-10', '1〜2', '120/80', '5歳3か月', '10以上', '(1,200)', '1,5', 'なし', '2023-05-01']) assert.equal(readNumber(text), null, text);
  assert.deepEqual([readNumber('1.234,56 €', ','), readNumber('1.234', ','), readNumber('0,5', ',')], [1234.56, 1234, 0.5]);
  assert.deepEqual([decimalSign(['0,5', '1,25']), decimalSign(['1,200', '3,400']), decimalSign(['1.5', '2'])], [',', '.', '.']);
  const made = make(table({ price: ['1,200円', null, '<5'] }), 'parse', { decimal: '.' });
  assert.deepEqual([made.values, made.type, made.lost], [[1200, null, null], 'integer', { count: 1, examples: ['<5'] }]);
});

test('a column made from two others follows both', () => {
  const data = table({ q1: [1, 2], q2: [3, 4], s: [4, 6] }, { s: { derivedFrom: { live: true, op: 'total', sources: ['q1', 'q2'], params: { stat: 'sum', reversed: [], low: null, high: null, need: 2 } } } });
  const changed = { ...data, rows: [{ q1: 1, q2: 10, s: 4 }, data.rows[1]] };
  assert.deepEqual(refreshDerived(changed, core).dataset.rows.map(({ s }) => s), [11, 6]);
});

test('a time with a mark of the half day on both sides is not read', () => {
  for (const text of ['2024-03-01 PM 12:30 AM', '2024-03-01 AM 9:00 AM']) assert.equal(readDate(text), null, text);
  for (const text of ['2024-03-01 12:30 PM', '2024-03-01 PM 12:30', '2024-03-01 午後0:30']) assert.equal(new Date(readDate(text).ms).toISOString(), '2024-03-01T12:30:00.000Z', text);
});
