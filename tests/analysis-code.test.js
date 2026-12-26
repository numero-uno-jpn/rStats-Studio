// The code of an analysis in reports (services/analysis-code.js, report-rmd.js, docs/UI_SPECIFICATION.ja.md §82).
// That the R code gives the same numbers is checked with R itself: tests/fixtures/r-code/README.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ref } from 'vue';
import { execute } from '../src/analyses/execute.js';
import { useAnalysisOptions } from '../src/composables/useAnalysisOptions.js';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { REPORT_CODE_TEXTS } from '../src/i18n/report-code.js';
import { analysisCode } from '../src/services/analysis-code.js';
import { buildAnalysisDataset } from '../src/services/data-definitions.js';
import { formulaName } from '../src/services/formula-words.js';
import { serializeReportHtml } from '../src/services/report-export.js';
import { serializeRmd } from '../src/services/report-rmd.js';
import { loadRStatsArea, noteCalls } from '../src/services/rstats-areas.js';
import { reportSection } from '../src/services/report-section.js';
import { exampleData } from './helpers/generated-example.js';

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

test('R: the columns by name, the rows that were used, and the settings by the names of R', async () => {
  const { result: { code } } = await runPreset('ttests-penguins');
  assert.ok(code.r.code.includes('d1 <- data[data$sex %in% "female", , drop = FALSE]'));
  assert.ok(code.r.code.includes('result1 <- t.test(d1$body_mass_g, d2$body_mass_g, var.equal = FALSE, mu = 0, alternative = "two.sided", conf.level = 0.95)'));
  assert.deepEqual([code.r.complete, code.r.packages], [true, ['effectsize']]);
  assert.deepEqual([...code.columns].sort(), ['body_mass_g', 'sex']);
  // The engine takes the last category as the event: said to R, which would read several events.
  assert.match((await runPreset('coxph-interaction')).result.code.r.code, /survival::coxph\(Surv\(months, event == 1\) ~ treatment/);
});

test('names with spaces and brackets are those of the data in R, and short words in JavaScript', async () => {
  const names = ['体重 (kg)', '体重 [kg]', 'age'];
  const variables = names.map((name) => ({ id: name, name, type: 'number' }));
  const rows = Array.from({ length: 12 }, (_, i) => ({ '体重 (kg)': 50 + i * 2.5, '体重 [kg]': 90 - (i * i) / 3, age: 30 + ((i * 7) % 11) }));
  const { lm } = await import('@numero-uno-jpn/rstats/tests');
  const data = Object.fromEntries(names.map((name) => [formulaName(name), rows.map((row) => row[name])]));
  const args = [`age ~ ${formulaName(names[0])} + ${formulaName(names[1])}`, data];
  const value = lm(...args);
  const { js, r } = analysisCode([{ area: 'tests', name: 'lm', args, value }], { dataset: { variables, rows } });
  assert.ok(r.code.includes('fit <- lm(age ~ `体重 (kg)` + `体重 [kg]`, data = data)'), r.code);
  assert.ok(js.includes('"age ~ 体重_kg + 体重_kg_2"'), js);
  assert.doesNotMatch(js + r.code, /_x[0-9a-f]+_/);
  assert.deepEqual((await runCode(js, rows)).fit.coefficients, value.coefficients);
});

test('what cannot be written is named, and so is what depends on it', () => {
  const rows = Array.from({ length: 300 }, (_, i) => ({ x: i }));
  const dataset = { variables: [{ id: 'x', name: 'x', type: 'number' }], rows };
  const x = rows.map((row) => row.x);
  const made = x.map((value) => Math.sin(value));
  const { js, r } = analysisCode([
    { area: 'descriptive', name: 'mean', args: [x], value: 149.5 },
    { area: 'descriptive', name: 'mean', args: [made], value: 0 },
    { area: 'tests', name: 'tTest', args: [x, null, { mu: 1, unknown: true }], value: {} },
    { area: 'tests', name: 'noSuchTest', args: [x], value: {} },
  ], { dataset });
  assert.ok(js.includes('// mean(): not shown, it was given values made in the app.'));
  assert.ok(r.code.includes('# tTest: no R code with unknown') && r.code.includes('# noSuchTest: no R code yet') && r.code.includes('result1 <- mean(data$x)'));
  assert.deepEqual([r.complete, r.any], [false, true]);
  assert.equal(analysisCode([], { dataset }), null);
});

test('reports: the code in the page without the data, and R Markdown with the columns it reads', async () => {
  const { dataset, options, result, section } = await runPreset('ttests-penguins');
  const record = { id: 'n', section, title: 'Body "mass"', comment: '# not a heading\n`code`', options, result: JSON.parse(JSON.stringify(result)), inputSnapshot: { dataset } };
  const report = { title: 'A: "b"', createdAt: '2026-12-27T00:00:00Z', sections: [reportSection(record, { dataset, locale: 'ja' })] };
  const html = serializeReportHtml(report, 'ja');
  assert.ok(html.includes('実行した計算 (JavaScript)') && html.includes('t.test(d1$body_mass_g'));
  assert.ok(!serializeReportHtml({ ...report, sections: [{ ...report.sections[0], includeCode: false }] }, 'ja').includes('t.test('));

  const rmd = serializeRmd(report, { locale: 'ja', dataOf: () => dataset });
  assert.ok(rmd.startsWith('---\ntitle: "A: \\"b\\""\n'));
  assert.match(rmd, /```\{r data-1, echo=FALSE\}\ndata <- read\.csv\(text = r"---\("body_mass_g","sex"\n|```\{r data-1, echo=FALSE\}\ndata <- read\.csv\(text = r"---\("sex","body_mass_g"\n/);
  assert.ok(rmd.includes('\\# not a heading\n\\`code\\`') && !rmd.includes('flipper_length_mm'));
  assert.equal(rmd.match(/^```/gm).length % 2, 0);
  const coded = { ...dataset, rows: dataset.rows.map((row) => ({ ...row, sex: row.sex && (row.sex === 'male' ? 'T' : 'F') })) };
  assert.ok(serializeRmd(report, { locale: 'ja', dataOf: () => coded }).includes('blank.lines.skip = FALSE, colClasses = c("sex" = "character"))'));
  // Without the data, or with other rows, the code is shown only.
  for (const dataOf of [() => null, () => ({ ...dataset, rows: dataset.rows.slice(1) })]) assert.ok(serializeRmd(report, { locale: 'ja', dataOf }).includes('{r analysis-1, eval=FALSE}'));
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
