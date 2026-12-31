import test from 'node:test';
import assert from 'node:assert/strict';
import * as tests from '@numero-uno-jpn/rstats/tests';
import * as descriptive from '@numero-uno-jpn/rstats/descriptive';
import * as causal from '@numero-uno-jpn/rstats/causal';
import { CENTRES, adviseCentre, centreAnswer, centreChoice, choiceFor, describeShape, orderMatters, discouragedReason, recommendSummary, recommendTest, testContext, testOptions, testSetting, suggestCategorical } from '../src/services/table-one-wizard.js';
import { buildTableOne, expectedTooSmall, defaultTableOneSettings as startingSettings, defaultTarget, mergeLevelItems, resolveTest, defaultTableOneOptions, MISSING, OTHER, OVERALL, TABLE_ONE_LIMITS } from '../src/services/table-one.js';
import { MARK_PRESETS, createTableOneFormatter, markFor, tableOneClipboard, tableOneFile } from '../src/services/table-one-format.js';
import { tableOneMessages } from '../src/i18n/table-one.js';

const rs = { tests, descriptive, causal };
// The p-values are off until someone wants them; the tests here want them.
const defaultTableOneSettings = () => { const base = startingSettings(); return { ...base, options: { ...base.options, showPValue: true } }; };
const variables = [
  { id: 'v1', name: 'arm', type: 'string', role: 'nominal' },
  { id: 'v2', name: 'age', type: 'number', role: 'continuous' },
  { id: 'v3', name: 'sex', type: 'string', role: 'nominal' },
  { id: 'v4', name: 'stage', type: 'string', role: 'ordinal', levels: ['I', 'II', 'III'] },
  { id: 'v5', name: 'dose', type: 'string', role: 'ordinal', levels: ['low', 'mid', 'high'] },
];
const A = [61, 55, 70, 48, 66, 59, 73, 52, 64, 58];
const B = [68, 72, 63, 77, 70, 66, 81, 74, 69, null];
const C = [75, 79, 71, 84, 77, 80, 73, 86, 78, 82];
const sexes = ['F', 'M', 'F', 'F', 'M', 'M', 'F', 'M', 'F', 'M'];
const stages = ['I', 'I', 'II', 'III', 'I', 'II', 'II', 'III', 'I', 'II'];
const rows = [];
[['A', A, 'low'], ['B', B, 'mid'], ['C', C, 'high']].forEach(([arm, ages, dose], g) => ages.forEach((age, i) => rows.push({
  arm, age, dose, sex: g === 1 && i === 0 ? null : sexes[(i + g) % 10], stage: stages[(i + 2 * g) % 10],
})));
rows.push({ arm: null, age: 60, sex: 'F', stage: 'I', dose: 'low' });
const dataset = { variables, rows };
const target = (id, patch = {}) => ({ ...defaultTarget(variables.find((v) => v.id === id), rows.map((row) => row[variables.find((v) => v.id === id).name])), ...patch });
const settings = (patch = {}) => {
  const base = defaultTableOneSettings();
  return { ...base, ...patch, grouping: { ...base.grouping, column: 'v1', ...(patch.grouping || {}) }, options: { ...base.options, ...(patch.options || {}) } };
};
const finite = (values) => values.filter((v) => v !== null);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} vs ${b}`);

test('a new table has no p-values until they are asked for; settings kept with them have them', () => {
  const about = { ...startingSettings(), grouping: { ...startingSettings().grouping, column: 'v1' }, targets: [target('v2')] };
  const format = (model) => createTableOneFormatter({ locale: 'en', label: (key) => key, options: model.options }).matrix(model);
  const plain = buildTableOne(dataset, about, rs);
  assert.equal(format(plain).showP, false);
  assert.deepEqual(format(plain).notes, []);
  const kept = JSON.parse(JSON.stringify({ ...about, options: { ...about.options, showPValue: true } }));
  assert.equal(format(buildTableOne(dataset, kept, rs)).showP, true);
});

test('a new row: continuous numbers are continuous, nominal and ordinal variables categorical with their levels', () => {
  assert.equal(target('v2').type, 'continuous');
  const stage = target('v4');
  assert.equal(stage.type, 'categorical');
  assert.equal(stage.ordered, true);
  assert.deepEqual(stage.levels.map((item) => item.value), ['I', 'II', 'III']);
  assert.deepEqual(mergeLevelItems([{ value: 'III', enabled: false }, { value: 'gone', enabled: true }], variables[3], ['I', 'II', 'III']).map((item) => [item.value, item.enabled]), [['III', false], ['I', true], ['II', true]]);
});

test('continuous cells are rStats.js summaries; the test is Welch (2 groups), Welch ANOVA (3+), Brunner–Munzel or Kruskal–Wallis', () => {
  const model = buildTableOne(dataset, settings({ targets: [target('v2'), target('v2', { summary: 'median', dispersion: 'iqr' })] }), rs);
  const [n, mean, median] = model.rows;
  assert.equal(n.kind, 'n');
  assert.deepEqual([n.cells.A.n, n.cells.B.n, n.cells.C.n, n.cells[MISSING].n, n.cells[OVERALL].n], [10, 10, 10, 1, 31]);
  close(mean.cells.A.mean, descriptive.mean(A));
  close(mean.cells.A.sd, descriptive.sd(A));
  assert.equal(mean.cells.B.n, 9);
  assert.equal(mean.cells.B.missing, 1);
  const [q1, q3] = descriptive.quantile(finite(B), [0.25, 0.75]);
  assert.deepEqual([median.cells.B.q1, median.cells.B.q3], [q1, q3]);
  assert.equal(mean.test, 'welch-anova');
  close(mean.result.pValue, tests.onewayTest([A, finite(B), C]).pValue);
  assert.equal(median.test, 'kruskal-wallis');
  close(median.result.pValue, tests.kruskalTest([A, finite(B), C]).pValue);

  const two = buildTableOne(dataset, settings({ grouping: { levels: [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }] }, targets: [target('v2'), target('v2', { summary: 'median' })] }), rs);
  assert.deepEqual(two.columns.map((column) => column.key), [OVERALL, 'A', 'B', MISSING]);
  close(two.rows[1].result.pValue, tests.tTest(A, finite(B)).pValue);
  close(two.rows[2].result.pValue, tests.brunnerMunzelTest(A, finite(B)).pValue);
  const mw = buildTableOne(dataset, settings({ grouping: { levels: [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }] }, targets: [target('v2', { summary: 'median' })], options: { twoGroupNonParametric: 'mann-whitney' } }), rs);
  close(mw.rows[1].result.pValue, tests.wilcoxTest(A, finite(B)).pValue);
});

test('categorical cells are n (%) of the non-missing values; 2×2 uses the N − 1 χ² by default, larger tables χ²', () => {
  const model = buildTableOne(dataset, settings({ grouping: { levels: [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }] }, targets: [target('v3')] }), rs);
  const header = model.rows.find((row) => row.kind === 'categorical');
  const female = model.rows.find((row) => row.kind === 'level' && row.level === 'F');
  const missing = model.rows.find((row) => row.kind === 'level' && row.level === MISSING);
  const count = (arm, sex) => rows.filter((row) => row.arm === arm && row.sex === sex).length;
  assert.deepEqual(female.cells.B, { n: count('B', 'F'), denominator: 9 });
  assert.equal(missing.cells.B.n, 1);
  assert.equal(header.test, 'n-1-chisq');
  const table = [['F', 'M'].map((sex) => count('A', sex)), ['F', 'M'].map((sex) => count('B', sex))];
  close(header.result.pValue, tests.chisqTest([[table[0][0], table[1][0]], [table[0][1], table[1][1]]], { nMinus1: true }).pValue);
  const chisq = buildTableOne(dataset, settings({ targets: [target('v3', { ordered: false }), target('v4', { ordered: false })] }), rs);
  assert.equal(chisq.rows.filter((row) => row.kind === 'categorical').every((row) => row.test === 'chisq'), true);
  assert.ok(Number.isFinite(chisq.rows.find((row) => row.kind === 'categorical').expected.min));
});

test('auto test choices follow the options: 2×2 test, binomial, Cochran–Armitage, ordinal association, Jonckheere, linear trend', () => {
  const options = defaultTableOneOptions();
  const cat = { type: 'categorical', test: 'auto', ordered: false };
  assert.equal(resolveTest(cat, { groupCount: 2, levelCount: 2, groupOrdered: false, options: { ...options, twoByTwoTest: 'chisq-yates' } }), 'chisq-yates');
  assert.equal(resolveTest(cat, { groupCount: 1, levelCount: 2, groupOrdered: false, options }), 'binom');
  assert.equal(resolveTest(cat, { groupCount: 1, levelCount: 3, groupOrdered: false, options }), null);
  assert.equal(resolveTest({ ...cat, ordered: true }, { groupCount: 2, levelCount: 3, groupOrdered: false, options }), 'cochran-armitage');
  assert.equal(resolveTest(cat, { groupCount: 3, levelCount: 2, groupOrdered: true, options }), 'cochran-armitage');
  assert.equal(resolveTest({ ...cat, ordered: true }, { groupCount: 3, levelCount: 3, groupOrdered: true, options: { ...options, ordinalAssociation: 'kendall' } }), 'kendall');
  const con = { type: 'continuous', test: 'auto', summary: 'median' };
  assert.equal(resolveTest(con, { groupCount: 3, groupOrdered: true, options: { ...options, useJonckheere: true } }), 'jonckheere');
  assert.equal(resolveTest({ ...con, summary: 'mean' }, { groupCount: 3, groupOrdered: true, options: { ...options, useLinearTrend: true } }), 'linear-trend');
  assert.equal(resolveTest({ ...con, test: 'none' }, { groupCount: 3, groupOrdered: false, options }), null);
  assert.equal(resolveTest({ ...con, test: 'mann-whitney' }, { groupCount: 2, groupOrdered: false, options }), 'mann-whitney');
});

test('trend tests use the ordered levels and groups: Cochran–Armitage, linear-by-linear, Jonckheere', () => {
  const grouping = { column: 'v5', ordered: true };
  const model = buildTableOne(dataset, settings({ grouping, targets: [target('v4', { test: 'linear-by-linear' }), target('v2', { summary: 'median', test: 'jonckheere' })] }), rs);
  const lbl = model.rows.find((row) => row.kind === 'categorical');
  const table = ['I', 'II', 'III'].map((stage) => ['low', 'mid', 'high'].map((dose) => rows.filter((row) => row.stage === stage && row.dose === dose).length));
  close(lbl.result.pValue, tests.lblTest(table).pValue);
  assert.deepEqual(model.columns.map((column) => column.key), [OVERALL, 'low', 'mid', 'high']);
  const jt = model.rows.find((row) => row.kind === 'continuous');
  close(jt.result.pValue, tests.jonckheereTest([...A, ...finite(B), ...C, 60], [...A.map(() => 'low'), ...finite(B).map(() => 'mid'), ...C.map(() => 'high'), 'low'], { levels: ['low', 'mid', 'high'], variant: 'clinfun' }).pValue);
});

test('SMD: tableOneSmd for two groups, the mean of the pairs for three; none with hidden levels, unless one is shown', () => {
  const model = buildTableOne(dataset, settings({ targets: [target('v2'), target('v3')], options: { showSMD: true } }), rs);
  const smd = model.rows.find((row) => row.kind === 'continuous').smd;
  const pair = (a, b) => causal.tableOneSmd([...a, ...b], [...a.map(() => 0), ...b.map(() => 1)]);
  assert.equal(smd.pairs.length, 3);
  close(smd.value, (pair(A, B) + pair(A, C) + pair(B, C)) / 3);
  assert.ok(Number.isFinite(model.rows.find((row) => row.kind === 'categorical').smd.value));
  const one = buildTableOne(dataset, settings({ targets: [target('v3', { levels: [{ value: 'F', enabled: true }, { value: 'M', enabled: false }] })], options: { showSMD: true } }), rs);
  close(one.rows.find((row) => row.kind === 'categorical').smd.value, model.rows.find((row) => row.kind === 'categorical').smd.value);
  const hidden = buildTableOne(dataset, settings({ targets: [target('v4', { levels: [{ value: 'I', enabled: true }, { value: 'II', enabled: true }, { value: 'III', enabled: false }] })], options: { showSMD: true } }), rs);
  assert.equal(hidden.rows.find((row) => row.kind === 'categorical').smd, null);
});

test('hidden levels: an "Other" row and column when asked; one level is tested against the rest', () => {
  const model = buildTableOne(dataset, settings({
    grouping: { levels: [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }], showOther: true },
    targets: [target('v4', { ordered: false, levels: [{ value: 'I', enabled: true }, { value: 'II', enabled: false }, { value: 'III', enabled: false }], showOther: true })],
  }), rs);
  assert.deepEqual(model.columns.map((column) => column.key), [OVERALL, 'A', 'B', OTHER, MISSING]);
  assert.ok(model.rows.some((row) => row.kind === 'level' && row.level === OTHER));
  assert.equal(model.rows.find((row) => row.kind === 'categorical').test, 'chisq');
});

test('without grouping: one column, the binomial test for two levels, correlations in the continuous columns', () => {
  const model = buildTableOne(dataset, { ...defaultTableOneSettings(), targets: [target('v3'), target('v2')], grouping: { column: null, byContinuous: true }, continuousColumns: ['v2'] }, rs);
  assert.deepEqual(model.columns.map((column) => column.key), [OVERALL, 'cor:v2']);
  const sex = model.rows.find((row) => row.kind === 'categorical');
  assert.equal(sex.test, 'binom');
  const f = rows.filter((row) => row.sex === 'F').length;
  const m = rows.filter((row) => row.sex === 'M').length;
  close(sex.result.pValue, tests.binomTest(f, f + m).pValue);
  const age = model.rows.find((row) => row.kind === 'continuous');
  close(age.cells['cor:v2'].correlation, 1);
});

test('limits: too many groups, too many levels', () => {
  const many = { variables, rows: Array.from({ length: TABLE_ONE_LIMITS.groups + 1 }, (_, i) => ({ arm: 'g' + i, age: i, sex: 'F', stage: 'I', dose: 'low' })) };
  assert.equal(buildTableOne(many, settings({ targets: [target('v2')] }), rs).error, 'tooManyGroups');
  const levels = { variables, rows: Array.from({ length: TABLE_ONE_LIMITS.levels + 1 }, (_, i) => ({ arm: 'A', age: i, sex: 's' + i, stage: 'I', dose: 'low' })) };
  const notice = buildTableOne(levels, settings({ targets: [{ ...defaultTarget(variables[2], []), levels: [] }] }), rs).rows.find((row) => row.kind === 'notice');
  assert.equal(notice.notice, 'tooManyLevels');
});

test('text: summaries with significant digits, p below the floor, marks per test, and the clipboard formats', () => {
  const model = buildTableOne(dataset, settings({ targets: [target('v2'), target('v3')] }), rs);
  const format = createTableOneFormatter({ locale: 'en', label: (key) => key, options: model.options });
  const mean = model.rows.find((row) => row.kind === 'continuous');
  assert.match(format.cellText(mean, model.columns.find((column) => column.key === 'A')), /^\d+\.\d \(\d+\.\d\)$/);
  assert.equal(format.pValue(0.00001), '< 0.001');
  assert.equal(format.pValue(0.04567), '0.046');
  assert.equal(format.pValue(NaN), '—');
  assert.deepEqual([markFor('asterisks', 1), markFor('symbols', 1), markFor('letters', 2)], ['**', '†', 'c']);
  const matrix = format.matrix(model);
  assert.equal(matrix.header.at(-1), 'tableOnePValue');
  // Two p-values: the tests by mark, then, without a mark, that they are not adjusted. One p-value needs no such note.
  assert.equal(matrix.notes.length, model.tests.length + 1);
  assert.equal(matrix.notes.at(-1), 'tableOneUnadjusted');
  assert.ok(tableOneClipboard(matrix, 'html').endsWith('<br>tableOneUnadjusted</p>'));
  const one = buildTableOne(dataset, settings({ targets: [target('v2')] }), rs);
  assert.ok(!format.matrix(one).notes.includes('tableOneUnadjusted'));
  assert.match(tableOneClipboard(matrix, 'markdown'), /^\| {2}\| tableOneOverall \|/);
  const cell = (text) => tableOneClipboard({ header: ['', 'n'], body: [[text, '1']], notes: [] }, 'markdown').split('\n')[2];
  assert.deepEqual(['a|b', String.raw`a\|b`, String.raw`a\b`].map(cell), [String.raw`| a\|b | 1 |`, String.raw`| a\\\|b | 1 |`, String.raw`| a\b | 1 |`]);
  assert.match(tableOneClipboard(matrix, 'html'), /^<table><thead><tr><th><\/th>/);
  assert.equal(tableOneClipboard(matrix, 'tsv').split('\n')[0].split('\t').length, matrix.header.length);
  assert.equal(createTableOneFormatter({ locale: 'de', label: (key) => key, options: model.options }).pValue(0.25), '0,250');
});

test('the words of Table 1 exist in every UI language, with the same placeholders', async () => {
  const { tableOneMessages } = await import('../src/i18n/table-one.js');
  const { supportedLocales } = await import('../src/i18n/messages.js');
  const keys = Object.keys(tableOneMessages.en).sort();
  const placeholders = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  for (const { code } of supportedLocales) {
    assert.deepEqual(Object.keys(tableOneMessages[code] ?? {}).sort(), keys, code);
    for (const key of keys) assert.deepEqual(placeholders(tableOneMessages[code][key]), placeholders(tableOneMessages.en[key]), `${code} ${key}`);
  }
});

// A data set of one categorical variable from its counts [level][group].
function fromCounts(counts) {
  const groupNames = counts[0].map((_, j) => 'g' + (j + 1));
  const levelNames = counts.map((_, i) => 'l' + (i + 1));
  const made = counts.flatMap((row, i) => row.flatMap((n, j) => Array.from({ length: n }, () => ({ g: groupNames[j], y: levelNames[i] }))));
  const vars = [{ id: 'g', name: 'g', type: 'string', role: 'nominal', levels: groupNames }, { id: 'y', name: 'y', type: 'string', role: 'nominal', levels: levelNames }];
  const base = defaultTableOneSettings();
  return (patch = {}, options = {}) => buildTableOne({ variables: vars, rows: made }, { ...base, grouping: { ...base.grouping, column: 'g' }, targets: [{ ...defaultTarget(vars[1], made.map((row) => row.y)), ...patch }], options: { ...base.options, ...options } }, rs).rows.find((row) => row.kind === 'categorical');
}

test("2×2: 'N − 1' χ², and Fisher when an expected count is below 1; other choices are kept", () => {
  const plenty = fromCounts([[12, 5], [7, 9]]);
  close(plenty().result.pValue, tests.chisqTest([[12, 5], [7, 9]], { nMinus1: true }).pValue);
  const sparse = [[1, 0], [9, 8]];
  const row = fromCounts(sparse)();
  assert.ok(row.expected.min < 1);
  assert.equal(row.test, 'fisher');
  close(row.result.pValue, tests.fisherTest(sparse).pValue);
  assert.equal(fromCounts(sparse)({ test: 'chisq' }).test, 'chisq');
  assert.equal(fromCounts(sparse)({}, { twoByTwoTest: 'boschloo' }).test, 'boschloo');
  // R 4.5.2: exact.test(matrix(c(12, 7, 5, 16), 2), method = "boschloo", cond.row = FALSE), the groups in the columns.
  assert.ok(Math.abs(fromCounts([[12, 5], [7, 16]])({}, { twoByTwoTest: 'boschloo' }).result.pValue - 0.0163410240632) < 1e-7);
  // Exactly 1 is not below 1: [[2, 0], [8, 10]] has expected counts 1 and 9.
  const edge = fromCounts([[2, 0], [8, 10]])();
  close(edge.expected.min, 1);
  assert.equal(edge.test, 'n-1-chisq');
});

test('larger tables keep χ² and carry a hint when the expected counts are small; the hint is not copied', () => {
  const counts = [[50, 4, 2], [950, 26, 8]];
  const row = fromCounts(counts)();
  assert.equal(row.test, 'chisq');
  close(row.result.pValue, tests.chisqTest(counts, { correct: false }).pValue);
  assert.equal(row.smallExpected, true);
  assert.equal(fromCounts(counts)({ test: 'fisher' }).smallExpected, false);
  assert.equal(fromCounts([[30, 30, 30], [20, 25, 30]])().smallExpected, false);
  assert.equal(expectedTooSmall({ cells: 10, small: 2, min: 1 }), false); // exactly 20%, exactly 1
  assert.equal(expectedTooSmall({ cells: 10, small: 3, min: 1 }), true);
  assert.equal(expectedTooSmall({ cells: 10, small: 1, min: 0.99 }), true);
  assert.equal(expectedTooSmall(null), false);
});

test('the expected counts keep the places of the table, with rows and columns of zeros left out', () => {
  const sub = [[3, 6], [7, 4]];
  const { expected } = fromCounts([[3, 0, 6], [7, 0, 4]])({}, { showPValue: false });
  const reference = tests.chisqTest(sub, { correct: false }).expected;
  // The empty group is not in the data at all here, so the table is the 2 × 2 one.
  assert.deepEqual(expected.matrix.map((row) => row.filter(Number.isFinite)), reference.map((row) => [...row]));
  assert.equal(expected.cells, 4);
  const row = buildTableOne(dataset, settings({ targets: [target('v4', { levels: [{ value: 'I', enabled: true }, { value: 'II', enabled: true }, { value: 'III', enabled: true }] })], options: { showPValue: false } }), rs).rows.find((item) => item.kind === 'categorical');
  assert.equal(row.result, null);
  assert.equal(row.expected.matrix.length, 3);
  assert.equal(row.expected.matrix[0].length, 3);
});

test('wizard: the shape is put into words from the deviations within the groups', () => {
  const symmetric = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const tail = [1, 1, 2, 2, 2, 3, 3, 4, 5, 9, 14];
  assert.deepEqual(describeShape(rs, [symmetric]), { form: 'symmetric', side: null, outliers: [], smallest: 9, small: true });
  assert.deepEqual([describeShape(rs, [tail]).form, describeShape(rs, [tail]).side], ['clear', 'right']);
  assert.deepEqual([describeShape(rs, [tail.map((v) => -v)]).form, describeShape(rs, [tail.map((v) => -v)]).side], ['clear', 'left']);
  // Two symmetric groups far apart, of unequal size: no tail.
  assert.equal(describeShape(rs, [[...symmetric, ...symmetric, ...symmetric], symmetric.map((v) => v + 100)]).form, 'symmetric');
  const far = describeShape(rs, [[...symmetric, 61, 48], symmetric]);
  assert.deepEqual(far.outliers, [48, 61]);
  // Many equal values: the others are not outliers.
  assert.deepEqual(describeShape(rs, [[0, 0, 0, 0, 0, 0, 0, 0, 1, 2]]).outliers, []);
  assert.equal(describeShape(rs, [[1, 2]]).form, 'unclear');
  assert.equal(describeShape(rs, [[5, 5, 5, 5, 5, 5]]).form, 'unclear');
  assert.equal(describeShape(rs, []).form, 'unclear');
  assert.equal(describeShape(rs, [Array.from({ length: 30 }, (_, i) => i)]).small, false);
});

test('wizard: only the answer decides the summary, never the shape', () => {
  assert.equal(choiceFor({ belief: 'symmetric' }), 'mean');
  assert.equal(choiceFor({ belief: 'skewed' }), 'median');
  assert.equal(choiceFor({ belief: 'score' }), 'median');
  assert.equal(choiceFor({ belief: 'unsure' }), null);
  assert.equal(choiceFor({ belief: 'unsure', pick: 'mean' }), 'mean');
  assert.equal(choiceFor(), null);
  // The description names no method.
  assert.deepEqual(Object.keys(describeShape(rs, [A])).sort(), ['form', 'outliers', 'side', 'small', 'smallest']);
});

test('wizard: the recommended test of a categorical row follows from the table', () => {
  const ok = { cells: 6, small: 0, min: 8 };
  const few = { cells: 6, small: 2, min: 1.5 };
  const pick = (context) => suggestCategorical(context)?.test ?? null;
  assert.equal(pick({ levelCount: 2, groupCount: 2, expected: { cells: 4, small: 2, min: 1 } }), 'n-1-chisq');
  assert.equal(pick({ levelCount: 2, groupCount: 2, expected: { cells: 4, small: 2, min: 0.9 } }), 'fisher');
  assert.equal(pick({ levelCount: 3, groupCount: 2, expected: ok }), 'chisq');
  assert.equal(pick({ levelCount: 3, groupCount: 2, expected: few }), 'fisher');
  assert.equal(pick({ levelCount: 2, groupCount: 3, expected: few }), 'fisher');
  assert.equal(pick({ levelCount: 3, groupCount: 2, ordered: true, expected: few }), 'cochran-armitage');
  assert.equal(pick({ levelCount: 2, groupCount: 3, groupOrdered: true, expected: ok }), 'cochran-armitage');
  assert.equal(pick({ levelCount: 3, groupCount: 3, ordered: true, groupOrdered: true, expected: ok }), 'linear-by-linear');
  assert.equal(pick({ levelCount: 3, groupCount: 3, ordered: true, expected: ok }), 'chisq');
  assert.equal(pick({ levelCount: 3, groupCount: 1 }), null);
  assert.equal(orderMatters({ levelCount: 2, groupCount: 2 }), false);
  assert.equal(orderMatters({ levelCount: 3, groupCount: 3, groupOrdered: false }), false);
});

test('"not sure" takes the recommendation from the shape; the other answers never do', () => {
  const shape = (form, outliers = []) => ({ form, outliers });
  assert.equal(recommendSummary(shape('symmetric')).summary, 'mean');
  assert.equal(recommendSummary(shape('slight')).summary, 'mean');
  assert.equal(recommendSummary(shape('clear')).summary, 'median');
  assert.equal(recommendSummary(shape('symmetric', [61])).summary, 'median');
  assert.equal(recommendSummary(shape('unclear')).summary, 'median');
  assert.equal(recommendSummary(null).summary, 'median');
  assert.equal(choiceFor({ belief: 'symmetric', pick: 'median' }), 'mean');
  assert.equal(choiceFor({ belief: 'skewed', pick: 'mean' }), 'median');
});

test('Table 1 wizard: how a row is shown, or what is compared; with tests "not sure" never looks at the shape', () => {
  assert.deepEqual(CENTRES.map((centre) => centreChoice({ centre, pick: 'median' })), ['mean', 'median', 'median']);
  assert.equal(centreChoice({ centre: 'unsure' }), null);
  assert.equal(centreChoice(undefined), null);
  // An answer about the distribution, kept by an earlier version, is read as what it decided.
  assert.deepEqual([{ belief: 'symmetric' }, { belief: 'skewed' }, { belief: 'score' }, { belief: 'unsure', pick: 'mean' }, { order: true }].map(centreAnswer), ['mean', 'median', 'median', 'mean', null]);
  const shapes = ['symmetric', 'slight', 'clear', 'unclear'].map((form) => ({ form, outliers: [] }));
  assert.deepEqual(shapes.map((shape) => adviseCentre(shape, false).summary), ['mean', 'mean', 'median', 'median']);
  assert.deepEqual([...shapes, null].map((shape) => adviseCentre(shape, true).summary), Array(5).fill('median'));
});

test('the tests offered for a row fit its groups and levels; those advised against come last, each with a reason', () => {
  const ok = { cells: 6, small: 0, min: 8 };
  const few = { cells: 6, small: 2, min: 1.5 };
  const list = (context, current) => { const { sound, discouraged } = testOptions(context, current); return [sound, discouraged]; };
  const con = { type: 'continuous', summary: 'mean' };
  assert.deepEqual(list({ ...con, groupCount: 2 }), [['welch-t', 'brunner-munzel'], ['student-t', 'mann-whitney']]);
  assert.deepEqual(list({ ...con, summary: 'median', groupCount: 2 }), [['brunner-munzel', 'welch-t'], ['student-t', 'mann-whitney']]);
  assert.deepEqual(list({ ...con, groupCount: 3 }), [['welch-anova', 'kruskal-wallis'], ['anova']]);
  assert.deepEqual(list({ ...con, groupCount: 3, groupOrdered: true })[0], ['welch-anova', 'kruskal-wallis', 'linear-trend', 'jonckheere']);
  assert.deepEqual(list({ ...con, groupCount: 1 }), [[], []]);
  const cat = { type: 'categorical', total: 60 };
  const two = { cells: 4, small: 0, min: 8 };
  assert.deepEqual(list({ ...cat, groupCount: 2, levelCount: 2, expected: two }), [['n-1-chisq', 'fisher', 'fisher-midp', 'boschloo', 'chisq'], ['chisq-yates']]);
  assert.deepEqual(list({ ...cat, total: 301, groupCount: 2, levelCount: 2, expected: { cells: 4, small: 2, min: 0.5 } }), [['fisher', 'fisher-midp'], ['chisq', 'chisq-yates']]);
  assert.deepEqual(list({ ...cat, groupCount: 3, levelCount: 2, expected: ok }), [['chisq', 'fisher'], []]);
  assert.deepEqual(list({ ...cat, groupCount: 3, levelCount: 2, expected: few }), [['fisher'], ['chisq']]);
  assert.deepEqual(list({ ...cat, groupCount: 2, levelCount: 3, ordered: true, expected: ok }), [['cochran-armitage', 'chisq', 'fisher'], []]);
  assert.deepEqual(list({ ...cat, groupCount: 3, levelCount: 3, ordered: true, groupOrdered: true, expected: ok }), [['linear-by-linear', 'chisq', 'fisher', 'spearman', 'kendall'], []]);
  // A test kept from another grouping stays visible, with the reason that it does not fit.
  assert.deepEqual(list({ ...con, groupCount: 3 }, 'mann-whitney')[1], ['anova', 'mann-whitney']);
  assert.equal(discouragedReason('mann-whitney', { ...con, groupCount: 3 }), 'tableOneAgainst.mismatch');
  assert.equal(discouragedReason('none', { ...con, groupCount: 3 }), null);
  // The recommended test is never one that is advised against; every reason has its words.
  for (const type of ['continuous', 'categorical']) for (const groupCount of [2, 3]) for (const levelCount of [2, 3]) for (const ordered of [true, false]) for (const groupOrdered of [true, false]) for (const expected of [ok, few]) for (const summary of ['mean', 'median']) {
    const context = { type, summary, groupCount, levelCount, ordered, groupOrdered, expected, total: 60 };
    const options = testOptions(context);
    assert.equal(options.sound[0], options.recommended);
    assert.equal(options.recommended, recommendTest(context).test);
    for (const test of options.discouraged) assert.ok(tableOneMessages.en[discouragedReason(test, context)], test);
  }
});

test("Student's t and the equal-variance ANOVA are those of rStats.js; a test of two groups is not run on three", () => {
  const two = settings({ grouping: { levels: [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }] }, targets: [target('v2', { test: 'student-t' })] });
  const row = buildTableOne(dataset, two, rs).rows.find((item) => item.kind === 'continuous');
  close(row.result.pValue, tests.tTest(finite(A), finite(B), { varEqual: true }).pValue);
  const anova = buildTableOne(dataset, settings({ targets: [target('v2', { test: 'anova' })] }), rs).rows.find((item) => item.kind === 'continuous');
  close(anova.result.pValue, tests.onewayTest([finite(A), finite(B), finite(C)], { varEqual: true }).pValue);
  const wrong = buildTableOne(dataset, settings({ targets: [target('v2', { test: 'mann-whitney' })] }), rs).rows.find((item) => item.kind === 'continuous');
  assert.ok(Number.isNaN(wrong.result.pValue) && wrong.result.error);
  // What is kept in the row: "auto" while that is the same test.
  const context = testContext(row);
  assert.equal(context.groupCount, 2);
  assert.equal(testSetting('welch-t', row.target, context, defaultTableOneOptions()), 'auto');
  assert.equal(testSetting('student-t', row.target, context, defaultTableOneOptions()), 'student-t');
  assert.equal(testSetting('none', row.target, context, defaultTableOneOptions()), 'none');
});

test('smooth scrolling goes as far as needed: down to the whole card, or to its top when it is taller than the view', async () => {
  const { revealTop } = await import('../src/services/smooth-scroll.js');
  const box = { scrollTop: 100, clientHeight: 300 };
  assert.equal(revealTop({ top: 150, height: 200 }, box), 100);
  assert.equal(revealTop({ top: 350, height: 200 }, box), 250);
  assert.equal(revealTop({ top: 350, height: 500 }, box), 350);
  assert.equal(revealTop({ top: 20, height: 200 }, box), 20);
});

test('the form of the table for the wizard: columns, row names with their summaries, cell patterns and tests, no numbers', async () => {
  const { tableOneSkeleton } = await import('../src/services/table-one-format.js');
  const label = (key) => key;
  const skeleton = tableOneSkeleton(dataset, settings({ targets: [target('v2', { summary: 'median', dispersion: 'iqr' }), target('v3')] }), label);
  assert.deepEqual(skeleton.columns.map((column) => column.key), [OVERALL, 'A', 'B', 'C']);
  assert.deepEqual(skeleton.rows.map((row) => [row.kind, row.column ?? null]), [['n', null], ['continuous', 'v2'], ['categorical', 'v3'], ['level', 'v3'], ['level', 'v3'], ['level', 'v3']]);
  assert.equal(skeleton.rows[1].label, 'age, tableOneSummaryMedianIqr');
  assert.equal(skeleton.rows[1].test, 'kruskal-wallis');
  assert.equal(skeleton.rows[2].test, 'chisq');
  assert.equal(skeleton.rows[3].pattern, 'tableOneSummaryNPercent');
  const none = tableOneSkeleton(dataset, { ...defaultTableOneSettings(), targets: [target('v2')] }, label);
  assert.deepEqual(none.columns.map((column) => column.key), [OVERALL]);
  assert.equal(none.showP, false);
});

test('marks of the tests: the presets run in the order the journals ask for, doubled after the last symbol', () => {
  const first = (style, count) => Array.from({ length: count }, (_, index) => markFor(style, index)).join(' ');
  assert.equal(first('asterisks', 4), '* ** *** ****');
  assert.equal(first('letters', 4), 'a b c d');
  assert.equal(first('numbers', 4), '1 2 3 4');
  assert.equal(first('symbols', 8), '* † ‡ § ‖ ¶ ** ††');
  assert.equal(first('lancet', 8), '* † ‡ § ¶ ‖ ** ††');
  assert.equal(first('cdc', 8), '* † ‡ § ¶ # ** ††');
  for (const { id } of MARK_PRESETS) assert.equal(new Set(Array.from({ length: 13 }, (_, index) => markFor(id, index))).size, 13, id);
});

test('letters and numbers are superscripts, so that no mark is read as a digit of p', () => {
  const label = (key) => key;
  const text = (marks) => {
    const model = buildTableOne(dataset, settings({ targets: [target('v2')], options: { marks } }), rs);
    return createTableOneFormatter({ label, options: model.options }).matrix(model);
  };
  const p = (matrix) => matrix.body.find((row) => row[0].startsWith('age')).at(-1);
  assert.match(p(text('numbers')), /\d¹$/);
  assert.match(p(text('letters')), /\dᵃ$/);
  assert.match(p(text('lancet')), /\d\*$/);
  assert.equal(text('numbers').notes[0], '¹ tableOneTest.welch-anova');
  assert.match(tableOneClipboard(text('letters'), 'html'), /\d<sup>a<\/sup><\/td>/);
  assert.match(tableOneClipboard(text('letters'), 'html'), /<p><sup>a<\/sup> tableOneTest\.welch-anova<\/p>/);
  assert.ok(!tableOneClipboard(text('symbols'), 'html').includes('<sup>'));
  assert.match(tableOneClipboard(text('letters'), 'tsv'), /\dᵃ/);
});

test('the table as files: CSV quoted, a byte order mark for spreadsheets, an HTML page', () => {
  const matrix = { header: ['', 'a, b'], body: [['  F', '1 "x"'], ['<i>', '2']], notes: ['* t'], marked: null };
  assert.equal(tableOneClipboard(matrix, 'csv'), ',"a, b"\r\n"  F","1 ""x"""\r\n<i>,2\r\n* t');
  assert.deepEqual([tableOneFile(matrix, 'csv').extension, tableOneFile(matrix, 'csv').text[0]], ['csv', '\ufeff']);
  assert.deepEqual([tableOneFile(matrix, 'tsv').extension, tableOneFile(matrix, 'tsv').text.split('\n')[1]], ['tsv', '  F\t1 "x"']);
  assert.equal(tableOneFile(matrix, 'markdown').extension, 'md');
  const { text, extension } = tableOneFile(matrix, 'html', { title: 'A & B', lang: 'ja' });
  assert.equal(extension, 'html');
  assert.match(text, /^<!DOCTYPE html>\n<html lang="ja"><head><meta charset="utf-8"><title>A &amp; B<\/title>/);
  assert.match(text, /<td>&lt;i&gt;<\/td>/);
});

test('the image: lines are broken at spaces and between Japanese characters; the widths of the columns', async () => {
  const { wrapText, columnWidths, layoutImage } = await import('../src/services/table-one-image.js');
  const ten = (text) => text.length * 10;
  assert.deepEqual(wrapText('mean (SD) of age', 100, ten), ['mean (SD)', 'of age']);
  assert.deepEqual(wrapText('対照群の平均', 30, ten), ['対照群', 'の平均']);
  assert.deepEqual(wrapText('abcdefgh ij', 40, ten), ['abcd', 'efgh', 'ij']);
  assert.deepEqual(wrapText('', 40, ten), ['']);
  // Nothing kept, or only a column that is gone: the table lays itself out.
  assert.equal(columnWidths(['n', 'A'], {}, () => 70), null);
  assert.equal(columnWidths(['n', 'A'], { B: 90 }, () => 70), null);
  assert.deepEqual(columnWidths(['n', 'A', 'C'], { A: 20, B: 90 }, () => 70), [70, 48, 70]);
  const label = (key) => key;
  const model = buildTableOne(dataset, settings({ targets: [target('v2'), target('v3')], options: { marks: 'letters' } }), rs);
  const matrix = createTableOneFormatter({ label, options: model.options }).matrix(model);
  assert.equal(matrix.columnKeys.length, matrix.header.length);
  const layout = layoutImage(matrix, null, (text) => text.length * 7);
  assert.equal(layout.rows.length, matrix.body.length);
  assert.deepEqual(layout.notes.map((note) => note.mark), ['a', 'b', ''].slice(0, layout.notes.length));
  assert.equal(layout.notes.at(-1).indent, 0);
  assert.ok(layout.rows.every((row) => row.cells.every((cell) => cell.lines.length === 1)));
  const narrow = layoutImage(matrix, matrix.columnKeys.map(() => 48), (text) => text.length * 7);
  assert.ok(narrow.rows.some((row) => row.height > layout.rows[0].height));
});

test('a line break or a tab in a name does not move the values of a copied table', () => {
  const matrix = { header: ['', 'Treatment\n(n = 3)'], body: [['Site\tA', '1 (33.3)']], notes: [] };
  assert.equal(tableOneClipboard(matrix, 'tsv'), '\tTreatment (n = 3)\nSite A\t1 (33.3)');
  assert.equal(tableOneClipboard(matrix, 'markdown').trimEnd().split('\n').length, 3);
  assert.match(tableOneClipboard(matrix, 'csv'), /"Treatment\n\(n = 3\)"/);
});

test('the whole keeps the people with no group when their column is hidden; a group that was not chosen is out of it', () => {
  const people = (grouping) => {
    const model = buildTableOne(dataset, settings({ grouping, targets: [target('v2')] }), rs);
    return { all: model.rows[0].cells[OVERALL].n, mean: model.rows[1].cells[OVERALL].mean, p: model.rows[1].result.pValue, keys: model.columns.map((column) => column.key) };
  };
  const [shown, hidden] = [people({ showMissing: true }), people({ showMissing: false })];
  assert.deepEqual([shown.all, hidden.all], [31, 31]);
  assert.deepEqual(hidden.keys, [OVERALL, 'A', 'B', 'C']);
  close(hidden.mean, shown.mean);
  close(hidden.p, shown.p);
  const levels = [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }];
  assert.deepEqual([people({ levels, showMissing: true }).all, people({ levels, showMissing: false }).all, people({ levels, showMissing: false, showOther: true }).all], [21, 21, 31]);
});

test('the form of the table has the continuous columns of the table, and what stands in them', async () => {
  const { tableOneSkeleton } = await import('../src/services/table-one-format.js');
  const about = { ...defaultTableOneSettings(), grouping: { column: null, byContinuous: true }, continuousColumns: ['v2'], targets: [target('v2'), target('v2', { summary: 'median', dispersion: 'iqr' }), target('v3')] };
  const skeleton = tableOneSkeleton(dataset, about, (key) => key);
  assert.deepEqual(skeleton.columns.map(({ key }) => key), buildTableOne(dataset, about, rs).columns.map(({ key }) => key));
  assert.equal(skeleton.columns.at(-1).label, 'age');
  assert.deepEqual(skeleton.rows.slice(0, 5).map(({ across }) => across), [undefined, 'r (Pearson)', 'ρ (Spearman)', undefined, 'tableOneSummaryMeanSd']);
  assert.ok(tableOneSkeleton(dataset, settings({ continuousColumns: ['v2'], targets: [target('v3')] }), (key) => key).columns.every(({ continuousColumn }) => !continuousColumn));
});

test('continuous columns: the correlation follows the summary of the row, or the choice', async () => {
  const { tableOneSkeleton } = await import('../src/services/table-one-format.js');
  // Not along a line, so that the two differ.
  const curved = { variables: [...variables, { id: 'w1', name: 'weight', type: 'number', role: 'continuous' }], rows: rows.map((row) => ({ ...row, weight: Math.exp(row.age / 5) })) };
  const x = curved.rows.map((row) => row.age);
  const y = curved.rows.map((row) => row.weight);
  const [pearson, spearman] = ['pearson', 'spearman'].map((method) => [tests.corTest(x, y, { method }).estimate].flat()[0]);
  assert.ok(spearman - pearson > 0.05);
  const table = (options) => {
    const about = { ...defaultTableOneSettings(), grouping: { column: null, byContinuous: true }, continuousColumns: ['w1'], targets: [target('v2'), target('v2', { summary: 'median', dispersion: 'iqr' })], ...(options ? { options } : {}) };
    const cells = buildTableOne(curved, about, rs).rows.filter((row) => row.kind === 'continuous').map((row) => row.cells['cor:w1']);
    assert.deepEqual(tableOneSkeleton(curved, about, (key) => key).rows.filter((row) => row.kind === 'continuous').map(({ across }) => /Spearman/.test(across) ? 'spearman' : 'pearson'), cells.map(({ method }) => method));
    return cells.map(({ correlation }) => correlation);
  };
  const same = (got, wanted) => got.forEach((value, i) => close(value, wanted[i]));
  same(table(), [pearson, spearman]);
  same(table({ digits: 3 }), [pearson, spearman]); // settings kept before there was a choice
  same(table({ correlation: 'pearson' }), [pearson, pearson]);
  same(table({ correlation: 'spearman' }), [spearman, spearman]);

  // The table says which it is, also where it is copied to; without such columns there is nothing to say.
  const said = (targets, options, continuousColumns = ['w1']) => {
    const model = buildTableOne(curved, { ...defaultTableOneSettings(), grouping: { column: null, byContinuous: true }, continuousColumns, targets, options }, rs);
    const label = (key, params) => (params?.method ? `${key} ${params.method}` : key);
    return createTableOneFormatter({ locale: 'en', label, options: model.options }).matrix(model);
  };
  const [byMean, byMedian] = [target('v2'), target('v2', { summary: 'median', dispersion: 'iqr' })];
  assert.deepEqual(said([byMean]).notes, ['tableOneNoteCorrelation Pearson']);
  assert.deepEqual(said([byMedian]).notes, ['tableOneNoteCorrelation Spearman']);
  assert.deepEqual(said([byMean, byMedian]).notes, ['tableOneNoteCorrelations']);
  assert.deepEqual(said([byMean, byMedian], { correlation: 'spearman' }).notes, ['tableOneNoteCorrelation Spearman']);
  assert.deepEqual(said([byMean], {}, []).notes, []);
  // The rows of a categorical variable have means and SDs in the same columns.
  const byLevel = target('v3', { type: 'categorical' });
  assert.deepEqual(said([byMean, byLevel]).notes, ['tableOneNoteCorrelationLevels Pearson']);
  assert.deepEqual(said([byMean, byMedian, byLevel]).notes, ['tableOneNoteCorrelationsLevels']);
  assert.deepEqual(said([byLevel]).notes, []);
  assert.match(tableOneClipboard(said([byMean]), 'csv'), /tableOneNoteCorrelation Pearson$/);
});

test('how the numbers were calculated is said only of what the table shows', () => {
  const said = (targets, options) => {
    const model = buildTableOne(dataset, { ...startingSettings(), grouping: { ...startingSettings().grouping, column: 'v1' }, targets, options }, rs);
    return createTableOneFormatter({ locale: 'en', label: (key) => key, options: model.options }).matrix(model).methodNotes;
  };
  const byMedian = target('v2', { summary: 'median', dispersion: 'iqr' });
  assert.deepEqual(said([target('v2')]), []);
  assert.deepEqual(said([byMedian]), ['tableOneNoteQuartiles']);
  assert.deepEqual(said([target('v2')], { showSMD: true }), ['tableOneNoteSmd']);
  assert.deepEqual(said([byMedian], { showSMD: true, showPValue: true }), ['tableOneNoteQuartiles', 'tableOneNoteSmd', 'tableOneNoteNoGroup']);
});

test('continuous columns: only where "Group by" asks for them, in the order of the list and not of the choosing', async () => {
  const { continuousItems } = await import('../src/services/table-one.js');
  const { tableOneSkeleton } = await import('../src/services/table-one-format.js');
  const more = { variables: [...variables, { id: 'w1', name: 'weight', type: 'number', role: 'continuous' }, { id: 'w2', name: 'height', type: 'number', role: 'continuous' }], rows: rows.map((row, i) => ({ ...row, weight: 50 + i, height: 160 + (i % 7) })) };
  const keys = (patch, byContinuous = true) => {
    const all = { ...defaultTableOneSettings(), grouping: { column: null, byContinuous }, targets: [target('v3')], ...patch };
    const drawn = buildTableOne(more, all, rs).columns.map(({ key }) => key);
    assert.deepEqual(tableOneSkeleton(more, all, (key) => key).columns.map(({ key }) => key), drawn);
    return drawn;
  };
  // Chosen from the last to the first: the table follows the list, here the order of the data.
  assert.deepEqual(keys({ continuousColumns: ['w2', 'w1', 'v2'] }), [OVERALL, 'cor:v2', 'cor:w1', 'cor:w2']);
  assert.deepEqual(keys({ continuousColumns: ['v2', 'w2'], continuousOrder: ['w2', 'w1', 'v2'] }), [OVERALL, 'cor:w2', 'cor:v2']);
  // Columns that came after the list was arranged stand at its end; those that are gone leave no gap.
  assert.deepEqual(continuousItems(more.variables, { continuousColumns: ['w1'], continuousOrder: ['gone', 'w2'] }).map(({ variable, enabled }) => [variable.id, enabled]), [['w2', false], ['v2', false], ['w1', true]]);
  assert.deepEqual(keys({ continuousColumns: ['v2'] }, false), [OVERALL]);
});

test('the label of a row with a confidence interval says its level, in the 8 languages', () => {
  const said = (locale, confidenceLevel) => createTableOneFormatter({
    locale, options: { ...defaultTableOneOptions(), confidenceLevel },
    label: (key, params = {}) => tableOneMessages[locale][key].replace(/\{(\w+)\}/g, (whole, name) => params[name] ?? whole),
  }).summaryName({ type: 'continuous', summary: 'mean', dispersion: 'ci' });
  assert.equal(Object.keys(tableOneMessages).length, 8);
  for (const locale of Object.keys(tableOneMessages)) {
    assert.match(said(locale, 0.95), /(?<!\d)95(?!\d)/, locale);
    assert.match(said(locale, 0.999), /(?<!\d)99[.,]9(?!\d)/, locale);
  }
  assert.equal(said('en', 0.9), 'mean [90% CI]');
});
