// The code of an analysis in reports (services/analysis-code.js, docs/UI_SPECIFICATION.ja.md §82).
// Every example is checked by tests/fixtures/calc-code/check-examples.mjs, which takes a few minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { execute } from '../src/analyses/execute.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { generatedPresets } from '../src/generated/examples.js';
import { entryPointOf, functionMetadata } from '../src/generated/run.js';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { REPORT_CODE_TEXTS } from '../src/i18n/report-code.js';
import { analysisCode, hasNumbers } from '../src/services/analysis-code.js';
import { buildAnalysisDataset } from '../src/services/data-definitions.js';
import { formulaName } from '../src/services/formula-words.js';
import { serializeReportHtml } from '../src/services/report-export.js';
import { loadRStatsArea, noteCalls } from '../src/services/rstats-areas.js';
import { reportSection } from '../src/services/report-section.js';
import { exampleData, manifest, runExample } from './helpers/generated-example.js';

const state = useAnalysisOptions(ref({ variables: [], rows: [] }));
async function runPreset(id) {
  const preset = analysisPresets.find((item) => item.id === id);
  const loaded = await exampleData(preset.data);
  const applied = applyPresetColumns(preset, loaded);
  const data = applied?.variables ? applied : loaded;
  const options = { ...structuredClone(state.analysisOptionDefaults), ...resolvePresetSettings(preset, data.variables) };
  const { dataset } = buildAnalysisDataset(data);
  const numericColumns = dataset.variables.filter(({ type }) => ['number', 'integer'].includes(type));
  const { result } = await execute({ section: preset.section, dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns, methods: [], records: [] });
  return { dataset, options, result, section: preset.section };
}

/** Runs the JavaScript of a report on the rows of the data, as its reader would. */
async function runCode(js, rows) {
  const engine = {};
  for (const [, area] of js.matchAll(/^import \{.*\} from '@numero-uno-jpn\/rstats\/(\w+)';$/gm)) engine[area] = await import(`@numero-uno-jpn/rstats/${area}`);
  const body = js.replace(/^import \{ readFileSync.*$/m, '')
    .replace(/^import (\{.*\}) from '@numero-uno-jpn\/rstats\/(\w+)';$/gm, 'const $1 = engine.$2;')
    .replace(/JSON\.parse\(readFileSync\(.*\)\)\.rows/, 'rows');
  const names = [...js.matchAll(/^const (\w+) = \w+\(/gm)].map(([, name]) => name);
  return new Function('rows', 'engine', `${body}\nreturn { ${names.join(', ')} };`)(rows, engine);
}

test('the code of an analysis calculates the same again', async () => {
  const tTest = await runPreset('ttests-penguins');
  const values = await runCode(tTest.result.code.js, tTest.dataset.rows);
  assert.equal(values.result1.pValue, tTest.result.testInfo?.pValue ?? tTest.result.values.pValue);

  const regression = await runPreset('regression-penguins');
  const { fit } = await runCode(regression.result.code.js, regression.dataset.rows);
  assert.deepEqual(fit.coefficients, (regression.result.fit ?? regression.result.values).coefficients);
});

/** An example of a generated analysis, with the code of its models before its own, as in the Notebook. */
async function runGenerated(id) {
  const preset = generatedPresets('rs:' + id.split(':')[0]).find((item) => item.id === id);
  const loaded = await exampleData(preset.data);
  const applied = applyPresetColumns(preset, loaded);
  const { dataset } = buildAnalysisDataset(applied?.variables ? applied : loaded);
  const codes = new Map();
  let code;
  const note = ({ binding }, args, value, used) => {
    const area = entryPointOf(functionMetadata(manifest(binding.area), binding.fn));
    code = analysisCode([{ area, name: binding.fn, args, value }], { dataset, models: used.map((values) => ({ values, code: codes.get(values) })), main: binding.fn });
    codes.set(value, code);
  };
  const value = await runExample(preset.generated, dataset, 0, { note });
  return { code, dataset, value };
}

test('an analysis of the models of other cards has their code first', async () => {
  const means = await runGenerated('emmeans:sig-03');
  assert.match(means.code.js, /const fit = lm\([\s\S]*const means = emmeans\(fit, \["species"\]\);/);
  assert.deepEqual((await runCode(means.code.js, means.dataset.rows)).means.linfct, means.value.linfct);

  // Two models: names of their own, and the same object of data, which the comparison asks for.
  const compared = await runGenerated('lmerAnova:sig-02');
  assert.match(compared.code.js, /const columns = \{[\s\S]*const fit = lmer\(.*, columns\);\nconst fit_2 = lmer\(.*, columns, .*\);\nconst result1 = lmerAnova\(\[fit, fit_2\]\);/);
  assert.equal(JSON.stringify((await runCode(compared.code.js, compared.dataset.rows)).result1), JSON.stringify(compared.value));
});

test('a model made from other data, or without code, is named', () => {
  const rows = Array.from({ length: 8 }, (_, i) => ({ x: i }));
  const dataset = { variables: [{ id: 'x', name: 'x', type: 'number' }], rows };
  const x = rows.map((row) => row.x);
  const model = { coefficients: [1, 2] };
  const { parts } = analysisCode([{ area: 'tests', name: 'lm', args: [x], value: model }], { dataset, main: 'lm' });
  const uses = [{ area: 'tests', name: 'coefci', args: [model], value: {} }, { area: 'descriptive', name: 'mean', args: [x], value: 3.5 }];
  const written = (data, code) => analysisCode(uses, { dataset: data, models: [{ values: model, code }] }).js;
  assert.ok(written(dataset, { parts }).includes('const result1 = coefci(fit);'));
  assert.ok(written(dataset, null).includes('// coefci(): not shown, it was given the model of another analysis, which has no code.'));
  const others = { ...dataset, rows: rows.map((row, i) => (i ? row : { x: 99 })) };
  assert.ok(written(others, { parts }).includes('// coefci(): not shown, it was given the model of another analysis, made from other data.'));
});

test('lists in the settings are not taken for columns, and made columns say what they are made of', async () => {
  const quantiles = await runGenerated('rq:sig-01');
  assert.ok(quantiles.code.js.includes('{ tau: [0.25, 0.75] }'), quantiles.code.js);
  const did = (await runPreset('did-programme')).result.code.js;
  assert.ok(did.includes('data.map((row) => (row["group"] === "programme" && [2023,2024].includes(row["year"]) ? 1 : 0))'), did);
  assert.match((await runPreset('contingency-readers')).result.code.js, /kappa2\(\[\.\.\.Array\(\d+\)\.fill\(\[1, 1\]\)/);
});

test('code that draws random numbers says so, unless it has a seed', async () => {
  const dataset = { variables: [], rows: [] };
  const draws = (args) => analysisCode([{ area: 'distributions', name: 'rnorm', args, value: [0] }], { dataset, drew: true }).js;
  assert.match(draws([5]), /draws random numbers/);
  assert.doesNotMatch(draws([5, { seed: 3 }]), /draws random numbers/);
  assert.doesNotMatch((await runPreset('ttests-penguins')).result.code.js, /draws random numbers/);
});

test('names with spaces and brackets are short words, which stay apart', async () => {
  const names = ['体重 (kg)', '体重 [kg]', 'age'];
  const variables = names.map((name) => ({ id: name, name, type: 'number' }));
  const rows = Array.from({ length: 12 }, (_, i) => ({ '体重 (kg)': 50 + i * 2.5, '体重 [kg]': 90 - (i * i) / 3, age: 30 + ((i * 7) % 11) }));
  const { lm } = await import('@numero-uno-jpn/rstats/tests');
  const data = Object.fromEntries(names.map((name) => [formulaName(name), rows.map((row) => row[name])]));
  const args = [`age ~ ${formulaName(names[0])} + ${formulaName(names[1])}`, data];
  const value = lm(...args);
  const { js } = analysisCode([{ area: 'tests', name: 'lm', args, value }], { dataset: { variables, rows } });
  assert.ok(js.includes('"age ~ 体重_kg + 体重_kg_2"'), js);
  assert.doesNotMatch(js, /_x[0-9a-f]+_/);
  assert.deepEqual((await runCode(js, rows)).fit.coefficients, value.coefficients);
});

test('what cannot be written is named', () => {
  const rows = Array.from({ length: 300 }, (_, i) => ({ x: i }));
  const dataset = { variables: [{ id: 'x', name: 'x', type: 'number' }], rows };
  const x = rows.map((row) => row.x);
  const made = x.map((value) => Math.sin(value));
  const { js } = analysisCode([
    { area: 'descriptive', name: 'mean', args: [x], value: 149.5 },
    { area: 'descriptive', name: 'mean', args: [made], value: 0 },
  ], { dataset });
  assert.ok(js.includes('// mean(): not shown, it was given values made in the app.'));
  assert.equal(analysisCode([], { dataset }), null);
});

test('reports: the code in the page, without the data', async () => {
  const { dataset, options, result, section } = await runPreset('ttests-penguins');
  const record = { id: 'n', section, title: 'Body "mass"', comment: '# not a heading\n`code`', options, result: JSON.parse(JSON.stringify(result)), inputSnapshot: { dataset } };
  const report = { title: 'A: "b"', createdAt: '2026-12-27T00:00:00Z', sections: [reportSection(record, { dataset, locale: 'ja' })] };
  const html = serializeReportHtml(report, 'ja');
  assert.ok(html.includes('計算のコード (JavaScript)') && html.includes('tTest(column(d1, &quot;body_mass_g&quot;)') && html.includes('計算のコード (R)') && html.includes('t.test('));
  assert.ok(!serializeReportHtml({ ...report, sections: [{ ...report.sections[0], includeCode: false }] }, 'ja').includes('tTest('));
});

test('several columns in one list, and parts of earlier results, are written in both languages', async () => {
  const repeated = await runPreset('repeated-grades');
  const { js, r } = repeated.result.code;
  assert.ok(js.includes('data.flatMap((row) => [row["G1"], row["G2"], row["G3"]])') && js.includes('[...column(data, "G1"), ...column(data, "G2"), ...column(data, "G3")]'), js);
  assert.ok(r.code.includes('rbind(data$G1, data$G2, data$G3)') && r.code.includes('c(data$G1, data$G2, data$G3)') && r.complete, r.code);
  await runCode(js, repeated.dataset.rows);
  for (const id of ['regression-penguins', 'quality-control-iris', 'multivariate-iris-kmeans', 'groups-dose-trend', 'bland-altman-students']) {
    const { result } = await runPreset(id);
    assert.ok(result.code.r && !/it uses a part|only the form with a formula/.test(result.code.r.code), id);
  }
});

test('the words are there in eight languages', () => {
  for (const [key, texts] of Object.entries(REPORT_CODE_TEXTS)) assert.equal(texts.filter(Boolean).length, 8, key);
});

test('two runs at the same time give no code rather than that of each other', async () => {
  const { mean } = await loadRStatsArea('descriptive');
  const first = noteCalls();
  mean([1, 2]);
  const second = noteCalls();
  mean([3, 4]);
  assert.deepEqual([second(), first()], [null, null]);
  const alone = noteCalls();
  mean([5, 6]);
  assert.deepEqual(alone().map(({ name, value }) => [name, value]), [['mean', 5.5]]);
});

test('values of the data are written as columns: groups of the same size, small groups, and what is made of columns', () => {
  const sizes = { a: 8, b: 8, c: 3, d: 1 };
  const rows = Object.entries(sizes).flatMap(([group, n], g) => Array.from({ length: n }, (_, i) => ({ group, score: 20.5 + g * 7 + i * 1.25 + (i % 3), se: 0.1 + g / 10 + i / 50, events: i + 1, size: 40 + g * 10 + i * 3 })));
  const dataset = { rows, variables: ['group', 'score', 'se', 'events', 'size'].map((name) => ({ id: name, name, type: name === 'group' ? 'text' : 'number' })) };
  const of = (group) => rows.filter((row) => row.group === group).map((row) => row.score);
  const all = (name) => rows.map((row) => row[name]);
  const chosen = new Set(['group', 'score', 'events', 'size']);
  const { js } = analysisCode([
    { area: 'tests', name: 'tTest', args: [of('a'), of('b'), { mu: 0 }], value: { a: 1 } },
    { area: 'tests', name: 'oneway', args: [[of('b'), of('c'), of('d')]], value: { a: 2 } },
    { area: 'tests', name: 'jonckheereTest', args: [[...of('c'), ...of('a'), ...of('b')]], value: { a: 3 } },
    { area: 'tests', name: 'rma', args: [all('score'), all('se').map((value) => value * value)], value: { a: 4 } },
    { area: 'tests', name: 'mean', args: [all('events').map((value, i) => value / rows[i].size)], value: { a: 5 } },
    { area: 'tests', name: 'sd', args: [all('score').slice(1, 12)], value: { a: 6 } },
  ], { dataset, chosen });
  assert.match(js, /tTest\(column\(d1, "score"\), column\(d2, "score"\)/);
  assert.match(js, /oneway\(\[column\(d2, "score"\), column\(d3, "score"\), column\(d4, "score"\)\]\)/);
  assert.match(js, /jonckheereTest\(\[\.\.\.column\(d3, "score"\), \.\.\.column\(d1, "score"\), \.\.\.column\(d2, "score"\)\]\)/);
  assert.match(js, /column\(data, "se"\)\.map\(\(value\) => value \* value\)/);
  assert.match(js, /row\["events"\] \/ row\["size"\]/);
  assert.match(js, /column\(data, "score"\)\.slice\(1, 12\)/);
  assert.doesNotMatch(js.replace(/^\/\/.*$/m, ''), /\d\.\d/, 'no value of the data');
});

test('a report does not say that the data are not in it when its code has some of their values', () => {
  const listed = 'const data = JSON.parse(x);\nconst result1 = tTest(column(d1, "Age"), [51, 46.5, 39, 48, 57, 52]);';
  assert.equal(hasNumbers(listed), true);
  assert.equal(hasNumbers('t.test(d1$Age, c(51, 46.5, 39,\n  48, NA, 52))'), true);
  assert.equal(hasNumbers('quantile(column(d1, "Age"), [0.25, 0.75]); chisqTest([[12, 5], [3, 9]])'), false);
  const html = (js) => serializeReportHtml({ title: 'R', sections: [{ id: 'a', included: true, includeCode: true, snapshot: { section: 'groups', title: 'T', code: { js }, result: {} } }] }, 'en');
  const [some, none] = [html(listed), html('const data = JSON.parse(x);')];
  assert.ok(some.includes('written in this code') && !some.includes('not in this report'));
  assert.ok(none.includes('not in this report') && !none.includes('written in this code'));
});
