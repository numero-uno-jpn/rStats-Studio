// The tables made of any result (analyses/auto-tables/, docs/UI_SPECIFICATION.ja.md §75): every example of an analysis
// without tables of its own gives them, in words of the screen, and their numbers are those of the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { autoTables, pack, unpack } from '../src/analyses/auto-tables/index.js';
import { execute } from '../src/analyses/execute.js';
import { methodName, modelName } from '../src/analyses/forecast-comparison/table.js';
import { analysisTables, autoTablesOf } from '../src/analyses/registry.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { bindings } from '../src/generated/bindings/index.js';
import { generatedPresets } from '../src/generated/examples.js';
import { readable } from '../src/generated/outcomes.js';
import { furtherResults, inputsOf } from '../src/generated/run.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { buildAnalysisDataset } from '../src/services/data-definitions.js';
import { resultMatrix } from '../src/services/result-table.js';
import { loadRStats } from '../src/services/rstats.js';
import { exampleData, runExample } from './helpers/generated-example.js';

const api = await loadRStats();
// No result to show, or a list of whole tables.
const WITHOUT = new Set(['r2dtable', 'setRandomSeed', 'setSeed', 'split']);
const INTERNAL = /undefined|NaN|\[object|\{\w+\}|_x[0-9a-f]+_|\bv\d+\b|rma\.|rStats/;
const said = (tables, locale) => JSON.stringify(tables.map((table) => [table.title, resultMatrix(table, locale)]));

function assertReadable(name, record) {
  for (const locale of RESULT_TABLE_LOCALES) {
    const tables = analysisTables(record, locale);
    assert.ok(tables.length, `${name}: tables`);
    assert.equal(new Set(tables.map(({ id }) => id)).size, tables.length, `${name}: ids`);
    const text = said(tables, locale);
    assert.equal(INTERNAL.exec(text)?.[0], undefined, `${name} (${locale})`);
    assert.deepEqual(tables.flatMap(({ notes = [] }) => notes).filter((note) => /= ?</.test(note)), [], `${name} (${locale})`);
  }
}

async function generated(fn) {
  const [preset] = generatedPresets(`rs:${fn}`);
  const binding = Object.values(bindings).flat().find((item) => item.fn === fn);
  const data = await exampleData(preset.data);
  const made = {};
  const value = await runExample(preset.generated, data, 0, made);
  const inputs = inputsOf(binding, value, made.given);
  const result = { kind: 'generated', fn, values: readable(value, made.given), further: await furtherResults(fn, value, made.given), ...(inputs ? { inputs } : {}) };
  // As it is after the project was saved.
  const tables = JSON.parse(JSON.stringify(autoTablesOf(`rs:${fn}`, result, data, api) ?? null));
  return { data, result, record: { section: `rs:${fn}`, result: { ...result, autoTables: tables }, inputSnapshot: { dataset: data } } };
}

test('only p values without regard to the number of comparisons are called unadjusted', async () => {
  const pairs = ({ record, result }, values = result.values) => {
    const tables = JSON.parse(JSON.stringify(autoTablesOf(record.section, { ...result, values }, record.inputSnapshot.dataset, api)));
    return analysisTables({ ...record, result: { ...record.result, values, autoTables: tables } }, 'en').find(({ columns }) => columns.some(({ key }) => key === 'p'));
  };
  const seen = (table) => [table.columns.find(({ key }) => key === 'p').label, table.notes[0]];
  for (const fn of ['gamesHowellTest', 'scheffeTest']) {
    const made = await generated(fn);
    assert.equal(made.result.values.pAdjustMethod, 'none', fn);
    assert.deepEqual(seen(pairs(made)), ['Adjusted p', 'p adjusted for multiple comparisons'], fn);
  }
  // Scheffé's p value is that of F over the number of groups less one: larger than that of the pair alone.
  const x = [1, 3, 2, 5, 4, 6, 5, 8, 2, 9, 4, 7];
  const g = x.map((_, i) => 'abc'[Math.floor(i / 4)]);
  const grid = (result) => result.pValue.flat().filter(Number.isFinite);
  const plain = grid(api.tests.pairwiseTTest(x, g, { pAdjustMethod: 'none' }));
  grid(api.tests.scheffeTest(x, g)).forEach((p, i) => assert.ok(p > plain[i]));
  const without = await generated('pairwiseTTest');
  const [label, note] = seen(pairs(without, { ...without.result.values, pAdjustMethod: 'none' }));
  assert.notEqual(label, 'Adjusted p');
  assert.equal(note, 'p not adjusted for multiple comparisons');
});

test('every example of the generated analyses gives tables', async () => {
  for (const { fn } of Object.values(bindings).flat()) {
    if (!generatedPresets(`rs:${fn}`)[0]) continue;
    const { record } = await generated(fn);
    if (WITHOUT.has(fn)) assert.equal(record.result.autoTables, null, fn); else assertReadable(fn, record);
  }
});

test('every example of the analyses with a form of their own gives tables', async () => {
  const state = useAnalysisOptions(ref({ variables: [], rows: [] }));
  for (const preset of analysisPresets) {
    // The form writes their formula; they have tables of their own.
    if (['glm', 'coxph'].includes(preset.section)) continue;
    const loaded = await exampleData(preset.data);
    const applied = applyPresetColumns(preset, loaded);
    const data = applied?.variables ? applied : loaded;
    const options = { ...structuredClone(state.analysisOptionDefaults), ...resolvePresetSettings(preset, data.variables) };
    const { dataset } = buildAnalysisDataset(data);
    const numericColumns = dataset.variables.filter(({ type }) => ['number', 'integer'].includes(type));
    const { result } = await execute({ section: preset.section, dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns, methods: state.forecastCompareAvailableMethods, records: [] });
    assertReadable(preset.id, { section: preset.section, options, result: { ...result, ...(result.autoTables ? { autoTables: JSON.parse(JSON.stringify(result.autoTables)) } : {}) }, inputSnapshot: { dataset } });
  }
});

const rowsOf = ({ result }, id) => autoTables(result, 'en').find((table) => table.id === id).rows;

test('the coefficients are those of the summaries of the engine', async () => {
  const polr = await generated('polr');
  const [summary] = polr.result.further.map((item) => item?.value ?? item).filter((item) => Array.isArray(item?.values));
  rowsOf(polr.record, 'coefficients').forEach(({ estimate, stdError, statistic }, i) => assert.deepEqual([estimate, stdError, statistic], summary.values[i].slice(0, 3)));

  const lmer = await generated('lmer');
  const rows = rowsOf(lmer.record, 'coefficients');
  const { estimate, stdError } = lmer.result.values.coefTable;
  assert.deepEqual(rows.map((row) => [row.estimate, row.stdError]), estimate.map((value, i) => [value, stdError[i]]));
  // The p values are of the summary, which has the degrees of freedom.
  const [ofLmer] = lmer.result.further.map((item) => item?.value ?? item).filter((item) => Array.isArray(item?.pValue));
  assert.deepEqual(rows.map(({ p }) => p), ofLmer.pValue);

  const cox = await generated('coxph');
  rowsOf(cox.record, 'coefficients').forEach(({ estimate, ratio, p }, i) => {
    assert.equal(ratio, Math.exp(estimate));
    assert.equal(p, cox.result.values.pValue[i]);
  });
});

test('the odds ratio of an ordinal regression is only that of the logit link', async () => {
  const state = useAnalysisOptions(ref({ variables: [], rows: [] }));
  const columnsOf = async (id) => {
    const preset = analysisPresets.find((item) => item.id === id);
    const data = await exampleData(preset.data);
    const options = { ...structuredClone(state.analysisOptionDefaults), ...resolvePresetSettings(preset, data.variables) };
    const { dataset } = buildAnalysisDataset(data);
    const { result } = await execute({ section: 'regression', dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns: dataset.variables, methods: [], records: [] });
    return autoTables(result, 'en').find((table) => table.id === 'coefficients').columns.map(({ label }) => label);
  };
  assert.ok((await columnsOf('regression-ordinal')).includes('Odds ratio'));
  assert.ok(!(await columnsOf('regression-ordinal-probit')).includes('Odds ratio'));
});

test('the tables keep every language and infinite limits as JSON', () => {
  const versions = RESULT_TABLE_LOCALES.map((locale) => [{ title: locale, rows: [{ limits: [-Infinity, 1.5], same: 'x' }] }]);
  const saved = JSON.parse(JSON.stringify(pack(versions)));
  versions.forEach((version, at) => assert.deepEqual(unpack(saved, at), version));
});

test('a limit that is infinite does not make the interval one of 100%', async () => {
  const [preset] = generatedPresets('rs:crr');
  const binding = Object.values(bindings).flat().find((item) => item.fn === 'crr');
  const data = structuredClone(await exampleData(preset.data));
  const headOf = async (covariates) => {
    const made = {};
    const value = await runExample({ ...preset.generated, example: { ...preset.generated.example, columns: { ...preset.generated.example.columns, cov1: covariates } } }, data, 0, made);
    const inputs = inputsOf(binding, value, made.given);
    const result = { kind: 'generated', fn: 'crr', values: readable(value, made.given), further: await furtherResults('crr', value, made.given), ...(inputs ? { inputs } : {}) };
    const table = autoTables({ autoTables: JSON.parse(JSON.stringify(autoTablesOf('rs:crr', result, data, api))) }, 'en').find(({ columns }) => columns.some(({ type }) => type === 'interval'));
    return { head: table.columns.find(({ type }) => type === 'interval').label, limits: table.rows.map((row) => row.ratioLimits?.[1]) };
  };
  assert.match((await headOf(['treatment_score', 'age_years'])).head, /^95%/);
  // Only those with the event have a score: the estimate grows without end.
  for (const row of data.rows) row.treatment_score = row.status === 1 ? 0.0185 : 0;
  const alone = await headOf(['treatment_score']);
  assert.deepEqual(alone.limits, [Infinity]);
  assert.doesNotMatch(alone.head, /%/);
  const both = await headOf(['treatment_score', 'age_years']);
  assert.ok(both.limits.includes(Infinity) && both.limits.some(Number.isFinite), JSON.stringify(both));
  assert.match(both.head, /^95%/);
});

test('equivalence, sample sizes and a network say in words how their numbers read', async () => {
  const notes = async (fn, locale = 'en') => analysisTables((await generated(fn)).record, locale);
  const tost = await notes('tost');
  assert.match(tost[0].notes.join(' '), /^The 90% confidence interval of the difference (lies within|is not wholly within) ±1\.25/m);
  assert.doesNotMatch(JSON.stringify(tost), /reject|epsilon/i);
  const { result } = await generated('tost');
  assert.equal(/lies within/.test(tost[0].notes.join(' ')), result.values.result === 'rejected');
  for (const [fn, words] of [['twoSampleMeanEquality', /group 1/], ['twoSampleSurvivalEquality', /group 2/], ['coxEquality', /both groups/]]) assert.match((await notes(fn))[0].notes[0], words, fn);
  assert.ok((await notes('netmeta')).some((table) => table.notes?.some((note) => /row ÷ column/.test(note))));
});

test('the tables of repeated measures, mixed models and comparisons of all pairs have no English heads in Japanese', async () => {
  for (const fn of ['aovEz', 'gamesHowellTest', 'kwAllPairsDunnTest', 'scheffeTest', 'tukeyTest', 'clmmAnova', 'jointTests', 'stl', 'ets', 'glmer']) {
    const { record } = await generated(fn);
    const names = new Set(record.inputSnapshot.dataset.variables.flatMap(({ id, name }) => [id, name]));
    const english = (text) => /[a-z]{3}/.test(text.replace(/Greenhouse|Geisser|Huynh|Feldt|Games|Howell|Dunn|Scheff\w*|Tukey/g, '')) && !/[぀-ヿ一-鿿]/.test(text) && !names.has(text);
    const tables = analysisTables(record, 'ja');
    assert.deepEqual(tables.flatMap(({ title, notes = [], columns }) => [title, ...notes, ...columns.map(({ label }) => label)]).filter((text) => text && english(text)), [], fn);
  }
});

test('the methods of a comparison of forecasts are named as in its form', async () => {
  const { forecastCompareAvailableMethods } = useAnalysisOptions(ref({ variables: [], rows: [] }));
  for (const id of forecastCompareAvailableMethods) for (const locale of RESULT_TABLE_LOCALES) assert.notEqual(methodName(id, locale), id, `${id} (${locale})`);
  assert.equal(methodName('snaive', 'ja'), '前の周期の同じ時期の値');
  assert.equal(modelName({ name: 'ETS(A,N,N)' }), 'ETS(A,N,N)');
  assert.equal(modelName({ name: "Croston's method" }), '');
});
