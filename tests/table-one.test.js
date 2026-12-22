import test from 'node:test';
import assert from 'node:assert/strict';
import * as tests from '@numero-uno-jpn/rstats/tests';
import * as descriptive from '@numero-uno-jpn/rstats/descriptive';
import * as causal from '@numero-uno-jpn/rstats/causal';
import { buildTableOne, defaultTableOneSettings, defaultTarget, mergeLevelItems, resolveTest, defaultTableOneOptions, MISSING, OTHER, OVERALL, TABLE_ONE_LIMITS } from '../src/services/table-one.js';
import { createTableOneFormatter, markFor, tableOneClipboard } from '../src/services/table-one-format.js';

const rs = { tests, descriptive, causal };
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

test('categorical cells are n (%) of the non-missing values; 2×2 uses Fisher by default, larger tables χ²', () => {
  const model = buildTableOne(dataset, settings({ grouping: { levels: [{ value: 'A', enabled: true }, { value: 'B', enabled: true }, { value: 'C', enabled: false }] }, targets: [target('v3')] }), rs);
  const header = model.rows.find((row) => row.kind === 'categorical');
  const female = model.rows.find((row) => row.kind === 'level' && row.level === 'F');
  const missing = model.rows.find((row) => row.kind === 'level' && row.level === MISSING);
  const count = (arm, sex) => rows.filter((row) => row.arm === arm && row.sex === sex).length;
  assert.deepEqual(female.cells.B, { n: count('B', 'F'), denominator: 9 });
  assert.equal(missing.cells.B.n, 1);
  assert.equal(header.test, 'fisher');
  const table = [['F', 'M'].map((sex) => count('A', sex)), ['F', 'M'].map((sex) => count('B', sex))];
  close(header.result.pValue, tests.fisherTest([[table[0][0], table[1][0]], [table[0][1], table[1][1]]]).pValue);
  const chisq = buildTableOne(dataset, settings({ targets: [target('v3', { ordered: false }), target('v4', { ordered: false })] }), rs);
  assert.equal(chisq.rows.filter((row) => row.kind === 'categorical').every((row) => row.test === 'chisq'), true);
  assert.ok(Number.isFinite(chisq.rows.find((row) => row.kind === 'categorical').result.minExpected));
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

test('SMD: tableOneSmd for two groups, the mean of the pairs for three; none with hidden levels', () => {
  const model = buildTableOne(dataset, settings({ targets: [target('v2'), target('v3')], options: { showSMD: true } }), rs);
  const smd = model.rows.find((row) => row.kind === 'continuous').smd;
  const pair = (a, b) => causal.tableOneSmd([...a, ...b], [...a.map(() => 0), ...b.map(() => 1)]);
  assert.equal(smd.pairs.length, 3);
  close(smd.value, (pair(A, B) + pair(A, C) + pair(B, C)) / 3);
  assert.ok(Number.isFinite(model.rows.find((row) => row.kind === 'categorical').smd.value));
  const hidden = buildTableOne(dataset, settings({ targets: [target('v3', { levels: [{ value: 'F', enabled: true }, { value: 'M', enabled: false }] })], options: { showSMD: true } }), rs);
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
  const model = buildTableOne(dataset, { ...defaultTableOneSettings(), targets: [target('v3'), target('v2')], continuousColumns: ['v2'] }, rs);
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
  assert.equal(matrix.notes.length, model.tests.length);
  assert.match(tableOneClipboard(matrix, 'markdown'), /^\| {2}\| tableOneOverall \|/);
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

test('wizard: the answers give a summary with reasons; no answer gives mean (SD); a preference wins', async () => {
  const { suggestContinuous, suggestCategorical, countSmallExpected } = await import('../src/services/table-one-wizard.js');
  assert.deepEqual(suggestContinuous({}), { summary: 'mean', dispersion: 'sd', reasons: ['tableOneWizardReasonDefault'], notes: [] });
  assert.equal(suggestContinuous({ kind: 'measured', shape: 'symmetric' }).summary, 'mean');
  assert.equal(suggestContinuous({ shape: 'skewed' }).summary, 'median');
  assert.equal(suggestContinuous({ shape: 'outliers' }).dispersion, 'iqr');
  assert.equal(suggestContinuous({ kind: 'score', shape: 'symmetric' }).summary, 'median');
  assert.ok(suggestContinuous({ kind: 'score' }).notes.includes('tableOneWizardNoteScore'));
  const meanAnyway = suggestContinuous({ shape: 'skewed', preference: 'mean' });
  assert.equal(meanAnyway.summary, 'mean');
  assert.deepEqual(meanAnyway.notes, ['tableOneWizardNoteMeanSkewed']);
  assert.equal(suggestContinuous({ shape: 'symmetric', preference: 'median' }).summary, 'median');
  assert.ok(suggestContinuous({ shape: 'multimodal' }).notes.includes('tableOneWizardNoteMultimodal'));
  assert.ok(suggestContinuous({ kind: 'count', shape: 'outliers', preference: 'mean' }).notes.includes('tableOneWizardNoteCount'));
  // Expected counts come from rStats.js chisqTest; only the cells below 5 are counted here.
  const expected = tests.chisqTest([[1, 4], [6, 2]], { correct: false }).expected;
  const small = countSmallExpected(expected);
  assert.equal(small.cells, 4);
  assert.equal(small.smallCells, expected.flat().filter((value) => value < 5).length);
  assert.ok(small.smallCells > 0);
  assert.deepEqual(suggestCategorical({ ordered: false, ...small }), { test: 'fisher', reasons: ['tableOneWizardReasonSmallExpected'] });
  // Ordered levels keep the trend test, whatever the expected counts.
  assert.deepEqual(suggestCategorical({ ordered: true, ...small }), { test: 'auto', reasons: ['tableOneWizardReasonOrdered'] });
  assert.deepEqual(suggestCategorical({ ordered: false, cells: 6, smallCells: 0 }), { test: 'auto', reasons: ['tableOneWizardReasonExpectedOk'] });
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
