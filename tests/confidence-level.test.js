// The confidence level of the tables and figures of a result can be chosen (docs/UI_SPECIFICATION.ja.md §92): no table keeps a
// fixed 95 % interval, and the numbers are those of the engine at the level asked for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import * as rsTests from '@numero-uno-jpn/rstats/tests';
import { execute } from '../src/analyses/execute.js';
import { analysisFigures, analysisTables, autoTablesOf } from '../src/analyses/registry.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { bindings } from '../src/generated/bindings/index.js';
import { generatedPresets } from '../src/generated/examples.js';
import { chartDataTable } from '../src/charts/chart-data.js';
import { figureDefaults } from '../src/charts/figure-look.js';
import { hasIntervals, withoutIntervals } from '../src/charts/intervals.js';
import { levelOf } from '../src/generated/level.js';
import { readable } from '../src/generated/outcomes.js';
import { asksLevel, atLevel, furtherResults } from '../src/generated/run.js';
import { withAddedSettings } from '../src/services/added-settings.js';
import { buildAnalysisDataset } from '../src/services/data-definitions.js';
import { loadRStats } from '../src/services/rstats.js';
import { exampleData, runExample } from './helpers/generated-example.js';

const api = await loadRStats();
const state = useAnalysisOptions(ref({ variables: [], rows: [] }));
const heads = (tables) => tables.flatMap(({ id, columns }) => columns.map(({ label }) => `${id}: ${label}`));
const fixed = (tables) => heads(tables).filter((label) => /95 ?%/.test(label));
const plain = (value) => JSON.parse(JSON.stringify(value));

async function dedicated(preset, more = {}) {
  const loaded = await exampleData(preset.data);
  const applied = applyPresetColumns(preset, loaded);
  const data = applied?.variables ? applied : loaded;
  const options = { ...structuredClone(state.analysisOptionDefaults), ...resolvePresetSettings(preset, data.variables), ...more };
  const { dataset } = buildAnalysisDataset(data);
  const numericColumns = dataset.variables.filter(({ type }) => ['number', 'integer'].includes(type));
  const { result } = await execute({ section: preset.section, dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns, methods: state.forecastCompareAvailableMethods, records: [] });
  return { section: preset.section, options, result: { ...result, ...(result.autoTables ? { autoTables: plain(result.autoTables) } : {}) }, inputSnapshot: { dataset } };
}
const at = (value) => Object.fromEntries(Object.entries(state.analysisOptionDefaults).filter(([name, usual]) => /conf|level/i.test(name) && usual === 0.95).map(([name]) => [name, value]));
// The range that holds 95 % of the differences, and levels that belong to one plan of several.
const OTHERS = new Set(['bland-altman', 'forecast-comparison']);

// What is left of the interval in a figure that is to be shown without it: its limits, the names of its axes, its note.
const HIDDEN = { showInterval: false, summaryInterval: 'none', band: false, predictionBand: false };
async function leftOfIntervals(record) {
  const left = [];
  let shown = 0;
  for (const figure of analysisFigures(record, 'en')) {
    const note = figure.noteFor ? figure.noteFor(figureDefaults({ ...figure.options, ...HIDDEN })) : figure.note;
    if (/confidence|80 ?%/i.test(note ?? '')) left.push(`${figure.id}: ${note}`);
    if (!figure.payload) continue;
    const data = { kind: figure.kind, ...(typeof figure.payload === 'function' ? await figure.payload(api) : figure.payload) };
    const names = ({ xLabel, yLabel }) => `${figure.id}: ${xLabel} | ${yLabel}`;
    if (!hasIntervals(data)) { if (/ CI\b/.test(names(data))) left.push(names(data)); continue; }
    shown += 1;
    const bare = withoutIntervals(data);
    if (hasIntervals({ ...bare, intervals: false })) left.push(`${figure.id}: limits`);
    if (/ CI\b/.test(names(bare))) left.push(names(bare));
    for (const { text } of bare.layers.rows ?? []) if (/\[/.test(text ?? '')) left.push(`${figure.id}: ${text}`);
    chartDataTable(bare);
  }
  return { left, shown };
}

test('no table of the analyses with a form of their own keeps 95 % when every level is another', async () => {
  const kept = [];
  let count = 0;
  let intervals = 0;
  for (const preset of analysisPresets) {
    // The forms of glm and coxph write their formula.
    if (['glm', 'coxph'].includes(preset.section) || OTHERS.has(preset.section)) continue;
    const record = await dedicated(preset, at(0.8));
    const found = fixed(analysisTables(record, 'en'));
    const { left, shown } = await leftOfIntervals(record);
    found.push(...left.map((text) => `without the interval, ${text}`));
    intervals += shown;
    if (found.length) kept.push(`${preset.id}: ${found.join('; ')}`);
    count += 1;
  }
  assert.deepEqual(kept, []);
  assert.ok(count > 60, String(count));
  assert.ok(intervals > 10, String(intervals));
});

test('no table of the generated analyses that ask for the level keeps 95 %', async () => {
  const kept = [];
  const shown = new Set();
  for (const { fn } of Object.values(bindings).flat()) {
    const [preset] = generatedPresets(`rs:${fn}`);
    if (!preset || !asksLevel(fn)) continue;
    const data = await exampleData(preset.data);
    const made = {};
    const usual = await runExample(preset.generated, data, 0, made);
    const given = atLevel(fn, made.given, 0.8);
    const value = given[0] === made.given[0] ? usual : rsTests[fn](...given);
    const result = { kind: 'generated', fn, values: readable(value, given), further: await furtherResults(fn, value, given, 0.8) };
    const tables = analysisTables({ section: `rs:${fn}`, result: { ...result, autoTables: plain(autoTablesOf(`rs:${fn}`, result, data, api) ?? null) }, inputSnapshot: { dataset: data } }, 'en');
    kept.push(...fixed(tables).map((label) => `${fn} ${label}`));
    if (heads(tables).some((label) => /80 ?%/.test(label))) shown.add(fn);
  }
  assert.deepEqual(kept, []);
  for (const fn of ['lm', 'glm', 'glmNb', 'lmer', 'glmer', 'polr', 'clm', 'multinom', 'nls', 'betareg', 'metareg', 'robustRma']) assert.ok(shown.has(fn), fn);
});

test('every generated analysis whose tables have a 95 % interval has a setting for it', async () => {
  const without = [];
  for (const { fn } of Object.values(bindings).flat()) {
    const [preset] = generatedPresets(`rs:${fn}`);
    if (!preset || asksLevel(fn)) continue;
    const data = await exampleData(preset.data);
    const made = {};
    const value = await runExample(preset.generated, data, 0, made);
    const result = { kind: 'generated', fn, values: readable(value, made.given), further: await furtherResults(fn, value, made.given) };
    const tables = analysisTables({ section: `rs:${fn}`, result: { ...result, autoTables: plain(autoTablesOf(`rs:${fn}`, result, data, api) ?? null) }, inputSnapshot: { dataset: data } }, 'en');
    if (!fixed(tables).length) continue;
    const paths = Object.keys(made.state.values ?? {});
    if (!paths.some((path) => /level|conf|ci$|ciWidth|alpha/i.test(path))) without.push(`${fn}: ${fixed(tables).join('; ')}`);
  }
  assert.deepEqual(without, []);
});

test('the figures of a generated analysis have the level of the test; without one, the figure asks for it', async () => {
  const figureAt = async (fn, confLevel) => {
    const { generated, data: named } = generatedPresets(`rs:${fn}`).find(({ generated: { example } }) => !example.models);
    const data = await exampleData(named);
    const made = {};
    const value = await runExample(generated, data, 0, made);
    const section = `rs:${fn}`;
    const record = { section, options: { generatedForms: { [section]: made.state } }, result: { kind: 'generated', fn, values: { ...value, confLevel } }, inputSnapshot: { dataset: data } };
    return analysisFigures(record, 'en');
  };
  const scatter = (await figureAt('corTest', 0.8)).find(({ kind }) => kind === 'scatter');
  assert.equal(scatter.options.bandLevel, '0.8');
  assert.match(scatter.note, /80%/);
  const levelsOf = async (fn) => (await figureAt(fn, 0.8)).filter(({ kind }) => kind === 'summary').map(({ options }) => options.ciLevel);
  const asked = await levelsOf('tTest');
  assert.ok(asked.length && asked.every((level) => level === '0.8'), String(asked));
  // The level of these is not that of the interval of one mean.
  for (const fn of ['varTest', 'scheffePostHoc', 'TukeyHSD', 'tTOST']) {
    const levels = await levelsOf(fn);
    assert.ok(levels.length && levels.every((level) => level === undefined), `${fn}: ${levels}`);
  }
});

test('a model of another level gets the level of the field, the usual one as well', () => {
  const fit = rsTests.metagen([0.1, 0.3, 0.5, 0.2, 0.6], [0.1, 0.12, 0.2, 0.15, 0.1], { levelMa: 0.8 });
  const levelAt = (level) => rsTests.metareg(...atLevel('metareg', [fit, [1, 2, 3, 4, 5]], level)).level;
  assert.deepEqual([0.8, 0.9, 0.95].map(levelAt), [80, 90, 95]);
  assert.equal(fit.levelMa, 0.8);
});

const groups = (settings) => analysisPresets.find((preset) => preset.section === 'groups' && Object.entries(settings).every(([key, value]) => preset.settings[key] === value) && !preset.settings.method);

test('three or more groups: the effects, the pairs of Tukey, the trend and the figure follow the level', async () => {
  const tukey = groups({ anovaPostHoc: 'tukey' });
  const [usual, wide] = [await dedicated(tukey), await dedicated(tukey, { ttestConfidence: 0.99 })];
  const cells = (record, id) => analysisTables(record, 'en').find((table) => table.id === id);
  for (const id of ['effects', 'pairs']) {
    assert.ok(heads([cells(usual, id)]).some((label) => label.includes('95%')), id);
    assert.ok(heads([cells(wide, id)]).some((label) => label.includes('99%')), id);
    cells(wide, id).rows.forEach(({ interval: [low, high] }, i) => { const [a, b] = cells(usual, id).rows[i].interval; assert.ok(high - low > b - a, id); });
  }
  // Each interval belongs to its pair: it is centred on the difference, and holds 0 as the p value says.
  for (const { difference, interval: [low, high], p } of cells(usual, 'pairs').rows) {
    assert.ok(Math.abs((low + high) / 2 - difference) < 1e-9 * Math.max(1, Math.abs(difference)));
    assert.equal(low <= 0 && high >= 0, p >= 0.05);
  }
  assert.equal(analysisFigures(wide, 'en').find(({ id }) => id === 'means').options.ciLevel, '0.99');
  // Another p value would be another analysis.
  assert.deepEqual(cells(wide, 'pairs').rows.map(({ p }) => p), cells(usual, 'pairs').rows.map(({ p }) => p));

  const trend = await dedicated(groups({ groupsGoal: 'trend', compareBy: 'mean' }) ?? tukey, { groupsGoal: 'trend', ttestConfidence: 0.9 });
  assert.equal(trend.result.trend.confLevel, 0.9);
  await assert.rejects(dedicated(tukey, { ttestConfidence: 1.2 }), /between 0 and 1|greater than 0 and less than 1/);
});

test('the bands of the figures say and draw the level', async () => {
  const preset = analysisPresets.find(({ section, settings }) => section === 'regression' && settings.regressionModelType !== 'ordinal' && settings.predictorVariable && !settings.regressionFormula);
  if (preset) {
    const scatter = analysisFigures(await dedicated(preset, { regressionConfidence: 0.9 }), 'ja').find(({ id }) => id === 'scatter');
    if (scatter) { assert.equal(scatter.options.bandLevel, '0.9'); assert.match(scatter.note, /90% 信頼区間.*90% が入る/); }
  }
  const correlation = analysisPresets.find(({ section, settings }) => section === 'correlation' && (settings.correlationMethod ?? 'pearson') === 'pearson');
  const lines = analysisFigures(await dedicated(correlation, { correlationConfidence: 0.99 }), 'de').find(({ id }) => id === 'scatter');
  assert.equal(lines.options.bandLevel, '0.99');
  assert.match(lines.note, /99-%-Konfidenzband/);
});

test('the usual level is not written into the settings, and cards from before had it', () => {
  assert.equal(levelOf({ values: {} }), 0.95);
  assert.equal(levelOf({ values: {}, confidence: 0.9 }), 0.9);
  assert.ok(Number.isNaN(levelOf({ confidence: 'x' })));
  assert.equal(withAddedSettings({}, 'regression').ordinalConfidence, 0.95);
  assert.equal(asksLevel('lm'), true);
  assert.equal(asksLevel('tTest'), false);
  assert.equal(asksLevel('clmm', 'y ~ a + b + (1 | id)'), false);
  assert.equal(asksLevel('clmm', 'y ~ a * b + (1 | id)'), true);
});
