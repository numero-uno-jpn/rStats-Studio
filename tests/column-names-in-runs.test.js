// Every analysis is calculated with the names of the columns (src/services/formula-words.js), and shows them as they are in the
// data. The same data are run with difficult names and with plain ones: the names shown are those of the data, the numbers alike.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execute } from '../src/analyses/execute.js';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { joinedNames } from '../src/analyses/coefficient-names.js';
import { buildImportedRows, makeVariables, originalNames, readByExtension } from '../src/services/rstats-io.js';
import { formulaName, plainText } from '../src/services/formula-words.js';
import { formulaColumns, rewriteSettings } from '../src/services/formula-columns.js';
import { partialCorrelation } from '../src/services/partial-correlation.js';
import { reportOptions } from '../src/services/report-options.js';
import { columnsIn, withPlainNames } from '../src/services/result-names.js';
import { coxFormulaOf } from '../src/services/model-formulas.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const difficult = { level: '痛み [0-2]', age: '年齢 (歳)', event: '2値 event', dose: '体重 (kg)', other: '体重 [kg]', month: 'v3', changed: 'changed at', arm: 'arm/群' };
const plain = Object.fromEntries(Object.keys(difficult).map((key) => [key, key]));
const kinds = { level: ['integer', 'ordinal'], age: ['integer', 'ordinal', ['15', '16', '17']], event: ['integer', 'nominal'], arm: ['factor', 'nominal', ['old', 'new']] };

function dataWith(names) {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const all = ['id', ...Object.values(names), ...Array.from({ length: 30 }, (_, i) => `extra${i}`)];
  const kindOf = (name) => kinds[Object.keys(names).find((key) => names[key] === name)] ?? ['number', 'continuous'];
  const variables = all.map((name, i) => { const [type, role, levels] = kindOf(name); return { id: `id-${i}`, name, type, role, ...(levels ? { levels } : {}) }; });
  const rows = Array.from({ length: 160 }, (_, i) => {
    const month = 1 + Math.round(random() * 40) / 2;
    const own = { level: Math.floor(random() * 3), age: 15 + Math.floor(random() * 3), event: random() < 0.6 ? 1 : 0, dose: Math.round(random() * 100) / 10, other: Math.round(random() * 100) / 10, month, changed: random() < 0.5 ? month / 2 : null, arm: random() < 0.5 ? 'old' : 'new' };
    return { ...Object.fromEntries(all.map((name) => [name, i])), ...Object.fromEntries(Object.entries(own).map(([key, value]) => [names[key], value])) };
  });
  return { id: 'd', name: 'd', revision: 1, variables, rows };
}
const defaults = Object.fromEntries(Object.entries(notebookApp().options.analysisOptionRefs).map(([name, item]) => [name, JSON.parse(JSON.stringify(item.value ?? null))]));

const CASES = {
  ordinal: ['regression', (f, id) => ({ regressionModelType: 'ordinal', ordinalResponseVariable: id('level'), ordinalPredictorVariables: ['age', 'arm', 'dose', 'other'].map(id), ordinalPlotVariable: id('arm') })],
  linear: ['regression', (f, id) => ({ outcomeVariable: id('month'), predictorVariable: id('dose'), regressionFormula: `${f('month')} ~ factor(${f('age')})*${f('dose')} + ${f('other')} + ${f('arm')} + I(${f('other')}^2)` })],
  glm: ['glm', (f, id) => ({ glmResponseVariable: id('event'), glmFamily: 'binomial', glmLink: 'logit', glmFormula: `${f('event')} ~ factor(${f('age')}) + ${f('dose')} + ${f('other')} + ${f('arm')}`, glmLevels: JSON.stringify({ [f('age')]: ['16', '15', '17'] }) })],
  coxph: ['coxph', (f, id) => ({ coxStatusVariable: id('event'), coxEventValue: '1', coxFormula: `Surv(${f('month')}, ${f('event')}) ~ ${f('age')} + ${f('arm')} + ${f('dose')} + ${f('other')}`, coxSubgroupExposureVariable: id('arm'), coxSubgroupVariables: [id('age')] })],
  'coxph, changes': ['coxph', (f, id) => ({ coxStatusVariable: id('event'), coxEventValue: '1', coxFormula: `Surv(${f('month')}, ${f('event')}) ~ ${f('dose')} + ${f('other')}`, coxChangeVariables: [id('changed')] })],
  manova: ['multivariate', (f, id) => ({ multivariateMethod: 'manova', multivariateResponses: [id('dose'), id('other')], multivariatePredictors: [id('arm')] })],
  lda: ['multivariate', (f, id) => ({ multivariateMethod: 'lda', multivariateLdaGrouping: id('arm'), multivariateLdaPredictors: [id('dose'), id('other')] })],
  'lda, categories': ['multivariate', (f, id) => ({ multivariateMethod: 'lda', multivariateLdaGrouping: id('level'), multivariateLdaPredictors: ['arm', 'dose', 'other'].map(id) })],
  did: ['did', (f, id) => ({ didOutcomeVariable: id('month'), didGroupVariable: id('arm'), didTreatedValue: 'new', didTimeVariable: id('level'), didFirstTreated: '1', didCovariates: ['age', 'dose', 'other'].map(id) })],
  propensity: ['propensity', (f, id) => ({ psTreatmentVariable: id('arm'), psTreatedValue: 'new', psMethod: 'weight', psCovariates: ['age', 'dose', 'other'].map(id), psTerms: [[id('dose'), id('dose')], [id('age'), id('other')]] })],
};
async function run(name, names) {
  const [section, settings] = CASES[name];
  const dataset = dataWith(names);
  const { variables, rows } = dataset;
  const options = { ...defaults, ...settings((key) => formulaName(names[key]), (key) => variables.find((variable) => variable.name === names[key]).id) };
  const { result } = await execute({ section, dataset, options, sourceRows: rows, locale: 'en', executionLocale: 'en', numericColumns: variables.filter(({ type }) => type !== 'factor'), methods: [], records: [] });
  return { id: 'r', section, options, result, datasetId: 'd', dataset, inputSnapshot: { dataset, dependencies: {} } };
}
const shownOf = (record) => ({
  output: record.result.formattedByLocale.en, tables: analysisTables(record, 'en', record.dataset.variables),
  figures: JSON.parse(JSON.stringify(analysisFigures(record, 'en') ?? [])), result: JSON.parse(JSON.stringify(withPlainNames(record.result))),
});
/** Everything of a value that is a number, in its order. */
const numbersIn = (value) => (typeof value === 'number' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(numbersIn) : []);
const textsIn = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? [...Object.keys(value), ...Object.values(value).flatMap(textsIn)] : []);

for (const name of Object.keys(CASES)) {
  test(`${name}: the names are those of the data, the numbers those of plain names`, async () => {
    const [hard, easy] = [await run(name, difficult), await run(name, plain)].map(shownOf);
    const escaped = Object.values(difficult).map(formulaName).filter((item) => !Object.values(difficult).includes(item));
    for (const [part, value] of Object.entries(hard)) assert.deepEqual(textsIn(value).filter((text) => escaped.some((item) => text.includes(item))).slice(0, 3), [], part);
    // Nor does a name that Studio made itself come out, whatever the columns are called.
    for (const part of ['output', 'tables', 'figures']) assert.deepEqual(textsIn(easy[part]).filter((text) => /_x[1-9a-f][0-9a-f]*_/.test(text)).slice(0, 3), [], part);
    assert.ok(hard.output.includes(difficult.dose) && hard.output.includes(difficult.other), hard.output);
    assert.deepEqual(numbersIn(hard.tables), numbersIn(easy.tables));
    assert.deepEqual(numbersIn(hard.result), numbersIn(easy.result));
    // The names of the rows are the same words, with the other names in them.
    const rename = (text) => Object.entries(difficult).reduce((now, [key, own]) => now.replaceAll(own, key), String(text));
    assert.deepEqual(hard.tables.map((table) => table.rows.map((row) => rename(row.name ?? ''))), easy.tables.map((table) => table.rows.map((row) => String(row.name ?? ''))));
  });
}

test('categories that are numbers are written apart from the name of their column', async () => {
  const record = await run('ordinal', difficult);
  const names = joinedNames(record.result.summary.rows, record.result.fit.formulaInfo.xlevels, columnsIn(record));
  assert.deepEqual(names.slice(0, 5), ['年齢 (歳): 16', '年齢 (歳): 17', 'arm/群: new', '体重 (kg)', '体重 [kg]']);
});

test('two headers that R would write alike are read as two columns, with their own values', async () => {
  const io = await import('@numero-uno-jpn/rstats/io');
  const bytes = new TextEncoder().encode('体重 (kg),体重 [kg],2回目\n50,60,1\n51,61,2\n');
  const { result, kind } = readByExtension(io, bytes, 'csv');
  originalNames(io, bytes, 'csv', {}, result);
  const variables = makeVariables(result, kind);
  assert.deepEqual(variables.map(({ name }) => name), ['体重 (kg)', '体重 [kg]', '2回目']);
  const { rows } = buildImportedRows(result, variables, kind, {});
  assert.deepEqual(rows.map((row) => variables.map(({ name }) => row[name])), [[50, 60, 1], [51, 61, 2]]);
});

test('the name in formulas depends on the column alone, and can be read back', () => {
  const names = ['age', '年齢', '体重 (kg)', '体重 [kg]', '体重  kg', '体重.kg.', '2型', ' b', '. b', '.b', 'b.', '_x20_', 'a_x20_b', 'a b', 'TRUE', 'T', '.', '%', 'a_b', '_a', '😀 x', 'log', '𠮷野', 'e\u0301'];
  const written = names.map(formulaName);
  assert.equal(new Set(written).size, names.length);
  assert.deepEqual(written.map(plainText), names);
  for (const name of written) assert.match(name, /^(\p{L}|\.)[\p{L}\p{N}._]*$/u);
  assert.equal(formulaName('体重 (kg)'), '体重_x20__x28_kg_x29_');
  assert.equal(plainText('factor(._x32_型)1:log(体重_x20__x28_kg_x29_)'), 'factor(2型)1:log(体重 (kg))');
});

test('a formula follows a column that is renamed, and marks one that is gone', () => {
  const [before, after] = [dataWith(plain), dataWith(difficult)].map(formulaColumns);
  const written = rewriteSettings({ glmFormula: 'event ~ dose + other', regressionEmmAdvancedOptionsJson: '{"at":{"dose":[1]},"by":"arm","dose":2}' }, { from: before, to: after });
  assert.equal(plainText(written.glmFormula), '2値 event ~ 体重 (kg) + 体重 [kg]');
  assert.deepEqual(Object.keys(JSON.parse(written.regressionEmmAdvancedOptionsJson)), ['at', 'by', 'dose']);
  assert.equal(rewriteSettings({ glmFormula: 'event ~ dose' }, { from: before, to: before.filter(({ name }) => name !== 'dose') }).glmFormula, 'event ~ «dose»');
});

test('a report shows the settings of its own analysis, with the names of the columns', async () => {
  const record = await run('linear', difficult);
  const shown = reportOptions({ ...record, options: { ...record.options, glmFormula: 'a ~ b' } }, record.dataset);
  assert.equal(shown.regressionFormula, 'v3 ~ factor(年齢 (歳))*体重 (kg) + 体重 [kg] + arm/群 + I(体重 [kg]^2)');
  assert.equal(shown.outcomeVariable, 'v3');
  assert.deepEqual(Object.keys(shown).filter((key) => /^(cox|glm|meta|generatedForms)/.test(key)), []);
  assert.doesNotMatch(JSON.stringify(shown), /id-\d/);
  const ordinal = await run('ordinal', difficult);
  const names = Object.keys(reportOptions(ordinal, ordinal.dataset)).filter((name) => /^(regression|ordinal|outcome|predictor)/.test(name));
  assert.deepEqual(names.filter((name) => !name.startsWith('ordinal')), ['regressionModelType']);
});

test('difference in differences: a category that is a number is named with its column', async () => {
  const record = await run('did', difficult);
  assert.deepEqual(record.result.values.names.slice(-4), ['年齢 (歳): 16', '年齢 (歳): 17', '体重 (kg)', '体重 [kg]']);
  assert.deepEqual(record.result.did.baseline.map(({ name }) => name), ['v3', '年齢 (歳): 15', '年齢 (歳): 16', '年齢 (歳): 17', '体重 (kg)', '体重 [kg]']);
});

test('columns called like those that Studio makes, or like a column with its category, are kept apart', async () => {
  const names = { ...plain, age: 'a', arm: 'a_', dose: 'level: 1', other: 'y', month: 'g', changed: 't1' };
  for (const name of ['did', 'propensity', 'lda, categories']) {
    const [odd, easy] = [await run(name, names), await run(name, plain)].map(shownOf);
    assert.deepEqual(numbersIn(odd.tables), numbersIn(easy.tables), name);
  }
});

test('partial correlation: the names of the columns change nothing', async () => {
  const { core, tests } = await loadRStats();
  const of = (names) => {
    const { variables, rows } = dataWith(names);
    const [first, second, ...others] = ['month', 'dose', 'other', 'age', 'arm'].map((key) => variables.find(({ name }) => name === names[key]));
    return partialCorrelation({ core, tests, rows, first, second, others, method: 'pearson', alternative: 'two.sided' });
  };
  assert.deepEqual(of(difficult), of(plain));
  assert.deepEqual(of({ ...plain, month: 'y', dose: 'x', other: 'z0' }), of(plain));
});

test('a chart of the values with themselves as sizes or groups is refused, as they were chosen for two parts', async () => {
  const dataset = dataWith(plain);
  const id = (name) => dataset.variables.find((variable) => variable.name === name).id;
  const run = (options) => execute({ section: 'quality-control', dataset, sourceRows: dataset.rows, locale: 'en', executionLocale: 'en', numericColumns: [], methods: [], records: [], options: { ...defaults, qualityChartType: 'shewhart', qualityQccType: 'u', qualityValueVariable: id('level'), ...options } });
  await assert.rejects(run({ qualitySubgroupVariable: id('arm'), qualitySizeVariable: id('level') }), /use the same column, “level”/);
  await assert.rejects(run({ qualitySubgroupVariable: id('level') }), /use the same column, “level”/);
});

test('the time and the status of a survival model are never among its predictors', () => {
  const dataset = dataWith(plain);
  const id = (name) => dataset.variables.find((variable) => variable.name === name).id;
  const formula = coxFormulaOf({ coxTimeVariable: id('month'), coxStatusVariable: id('event'), coxPredictorVariables: [id('month'), id('event'), id('dose')] }, dataset);
  assert.equal(formula, 'Surv(month, event) ~ dose');
});

/** One analysis of the plain data, with changes of the settings (and of the data). */
function runWith(section, settings, change = (dataset) => dataset) {
  const dataset = change(dataWith(plain));
  const id = (name) => dataset.variables.find((variable) => variable.name === name).id;
  return execute({ section, dataset, options: { ...defaults, ...settings(id) }, sourceRows: dataset.rows, locale: 'en', executionLocale: 'en', numericColumns: dataset.variables.filter(({ type }) => type !== 'factor'), methods: [], records: [] });
}

test('a column chosen for two parts of an analysis is said, and not calculated', async () => {
  const table = (id) => ({ contingencyRowVariable: id('event'), contingencyColumnVariable: id('arm'), contingencyTest: 'chisq' });
  assert.ok((await runWith('contingency', (id) => ({ ...table(id), contingencyStrataVariable: id('level') }))).result.contingency.strata);
  await assert.rejects(runWith('contingency', (id) => ({ ...table(id), contingencyStrataVariable: id('arm') })), /use the same column, “arm”/);
  const survival = (id) => ({ survivalTimeVariable: id('month'), survivalStatusVariable: id('event'), survivalEventValue: '1' });
  await runWith('survival', survival);
  await assert.rejects(runWith('survival', (id) => ({ ...survival(id), survivalTimeVariable: id('event') })), /use the same column, “event”/);
  await runWith('survival', (id) => ({ ...survival(id), survivalGroupVariable: id('arm') }));
  for (const other of ['month', 'event']) await assert.rejects(runWith('survival', (id) => ({ ...survival(id), survivalGroupVariable: id(other) })), new RegExp(`use the same column, “${other}”`));
  await assert.rejects(runWith('survival', (id) => ({ ...survival(id), survivalWeightsVariable: id('month') })), /use the same column, “month”/);
  await assert.rejects(runWith('coxph', (id) => ({ coxStatusVariable: id('event'), coxEventValue: '1', coxFormula: 'Surv(event, event) ~ dose' })), /use the same column, “event”/);
  const glm = (id) => ({ glmResponseVariable: id('level'), glmFamily: 'poisson', glmLink: 'log', glmFormula: 'level ~ dose' });
  await runWith('glm', (id) => ({ ...glm(id), glmWeights: id('month') }));
  await assert.rejects(runWith('glm', (id) => ({ ...glm(id), glmWeights: id('level') })), /use the same column, “level”/);
  await assert.rejects(runWith('glm', (id) => ({ ...glm(id), glmOffset: id('level') })), /use the same column, “level”/);
  await assert.rejects(runWith('glm', (id) => ({ ...glm(id), glmErrors: 'cluster', glmClusterVariable: id('level') })), /use the same column, “level”/);
  const line = (id) => ({ outcomeVariable: id('month'), predictorVariable: id('dose'), regressionErrors: 'cluster' });
  await runWith('regression', (id) => ({ ...line(id), regressionClusterVariable: id('level') }));
  await assert.rejects(runWith('regression', (id) => ({ ...line(id), regressionClusterVariable: id('month') })), /use the same column, “month”/);
  await assert.rejects(runWith('glm', (id) => ({ glmResponseVariable: id('level'), glmFamily: 'binomial', glmLink: 'logit', glmFormula: 'level ~ dose', glmTrialsVariable: id('level') })), /use the same column, “level”/);
});

test('discriminant analysis: new cases with two columns of the same label, and categories with a comma', async () => {
  const change = (labels) => (dataset) => ({
    ...dataset,
    variables: dataset.variables.map((variable) => (['arm', 'extra0'].includes(variable.name) ? { id: variable.id, name: variable.name, label: labels ? 'Same' : variable.name, type: 'factor', role: 'nominal' } : variable)),
    rows: dataset.rows.map((row, i) => ({ ...row, extra0: ['x, 1', 'y; 2', 'z'][(i * 7) % 3] })),
  });
  const cases = [['new', 'y; 2', '3.5'], ['old', 'x, 1', '6']].map((cells) => cells.join('\t')).join('\n');
  const settings = (id) => ({ multivariateMethod: 'lda', multivariateLdaGrouping: id('level'), multivariateLdaPredictors: ['arm', 'extra0', 'dose'].map(id), multivariateLdaNewdata: cases });
  const [same, apart] = await Promise.all([true, false].map(async (labels) => JSON.parse(JSON.stringify((await runWith('multivariate', settings, change(labels))).result))));
  const predicted = (result) => { let found = null; JSON.stringify(result, (key, value) => { if (key === 'externalPredictionRows') found = value; return value; }); return found; };
  assert.equal(predicted(same).length, 2);
  assert.deepEqual(predicted(same), predicted(apart));
});
