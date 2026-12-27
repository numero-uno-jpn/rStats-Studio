// The R code of every example (docs/UI_SPECIFICATION.ja.md §82), written to a folder with its data and the values of the app,
// for check.R, which runs it and compares. Needs R and its packages, so it is not part of the tests.
// node tests/fixtures/calc-code/write-r.mjs <folder> <dedicated|generated> <part> <parts> [id of one example]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../../', import.meta.url).href;
const at = (path) => import(root + path);
const [, , folder, what, part, parts, only] = process.argv;
const H = await at('tests/helpers/generated-example.js');
const { buildAnalysisDataset } = await at('src/services/data-definitions.js');
const { analysisPresets, applyPresetColumns, resolvePresetSettings } = await at('src/data/analysis-presets.js');
const { analysisCode, DATA_FILE } = await at('src/services/analysis-code.js');
const { formulaName, mentions } = await at('src/services/formula-words.js');
const { ownSettings } = await at('src/services/section-options.js');
const { noteCalls } = await at('src/services/rstats-areas.js');
const r = await import('@numero-uno-jpn/rstats/r-code');

/** The numbers of a result that a reader looks at: each has to be somewhere in what R gives. */
const KEYS = /^(estimate|coefficients|beta|b|se|stdErrors|standardErrors|ci|ciLower|ciUpper|lower|upper|pValue|pValues|p|statistic|zValue|tValue|logLik|deviance|aic|tau2|I2|Q|fitted|residuals|value|kappa)$/;
function numbersOf(value, path = '', depth = 0, found = {}) {
  if (depth > 4 || value === null || typeof value !== 'object') return found;
  for (const [key, item] of Object.entries(value)) {
    const here = `${path}.${key}`;
    if (/^(data|model|fit|call|options|formulaInfo)$/.test(key)) continue;
    if (typeof item === 'number' && Number.isFinite(item) && KEYS.test(key)) found[here] = [item];
    else if ((Array.isArray(item) || ArrayBuffer.isView(item)) && KEYS.test(key) && Array.from(item).every((x) => typeof x === 'number')) found[here] = Array.from(item).filter(Number.isFinite).slice(0, 50);
    else numbersOf(item, here, depth + 1, found);
  }
  return found;
}
// Where none of these is there (tables, residuals): every number, by the name it has, without the sizes and the parts of a
// grid that R does not show.
const HIDDEN = /^(data|model|fit|call|options|formulaInfo|linfct|grid|V|vcov|bhat|levels|roles|predictors|weights|wgt|n|nObs|nobs|nUsed|nGroups|nTotal|ngroups|df|level|size|by|famSize|estName|misc|nInput|offset|cov|covExp|sd|sigma|rowFam)$/;
const allNumbers = (value) => {
  const found = {};
  const go = (item, name, depth) => {
    if (typeof item === 'number') { if (Number.isFinite(item) && (found[name] ??= []).length < 60) found[name].push(item); } else if (item && typeof item === 'object' && depth < 5) for (const [key, part] of Object.entries(item)) if (!HIDDEN.test(key)) go(part, /^[0-9]+$/.test(key) ? name : key, depth + 1);
  };
  go(value, 'value', 0);
  return found;
};
const checked = (value) => { const some = numbersOf(value); return Object.keys(some).length ? some : allNumbers(value); };
const count = {};
function write(id, code, dataset, noted) {
  const state = !code ? 'nothing' : !code.r.code ? 'none' : code.r.complete ? 'all' : 'some';
  count[state] = (count[state] ?? 0) + 1;
  if (only) console.log(code?.js, '\n\n', code?.r.code);
  if (!code?.r.code) return;
  const here = join(folder, id.replace(/[^\w.-]/g, '_'));
  mkdirSync(here, { recursive: true });
  writeFileSync(join(here, 'code.R'), code.r.code);
  writeFileSync(join(here, `${DATA_FILE}.json`), JSON.stringify({ rows: dataset.rows }));
  // The calls in the order of their names in the code.
  const names = [...code.js.matchAll(/^const (\w+) = (\w+)\(/gm)].filter(([, name]) => name !== 'data' && name !== 'column');
  const plain = (value) => JSON.stringify(checked(value));
  const queue = new Map();
  for (const { name, value } of noted) { const list = queue.get(name) ?? []; if (!list.some((other) => plain(other) === plain(value))) list.push(value); queue.set(name, list); }
  const expected = names.filter(([, name]) => new RegExp(`^${name} <- `, 'm').test(code.r.code))
    .map(([, name, fn]) => ({ name, fn, values: (queue.get(fn) ?? []).map((value) => checked(value)) }));
  writeFileSync(join(here, 'expected.json'), JSON.stringify(expected));
}
const load = async (preset) => { const loaded = await H.exampleData(preset.data); const applied = applyPresetColumns(preset, loaded); return applied?.variables ? applied : loaded; };
const chosenIn = (dataset, text) => new Set(dataset.variables.filter(({ id, name }) => text.includes(`"${id}"`) || text.includes(JSON.stringify(name)) || mentions(text, formulaName(name))).map(({ id }) => id));

if (what === 'dedicated') {
  const { ref } = await import('vue');
  const { useAnalysisOptions } = await at('src/composables/useAnalysisOptions.js');
  const { coxFormulaOf, glmFormulaOf } = await at('src/services/model-formulas.js');
  const { execute } = await at('src/analyses/execute.js');
  const state = useAnalysisOptions(ref({ variables: [], rows: [] }));
  for (const [i, preset] of analysisPresets.entries()) {
    if (only ? preset.id !== only : i % parts != part) continue;
    // Nothing of these has R code yet, and they take the most time.
    if (!only && /ets|arima|forecast|tscv/i.test(preset.section)) { count.later = (count.later ?? 0) + 1; continue; }
    const data = await load(preset);
    const { dataset } = buildAnalysisDataset(data);
    const options = { ...structuredClone(state.analysisOptionDefaults), ...resolvePresetSettings(preset, data.variables) };
    if (preset.after?.includes('buildGlmFormula')) options.glmFormula = glmFormulaOf(options, data);
    if (preset.after?.includes('buildCoxFormula')) options.coxFormula = coxFormulaOf(options, data);
    const end = noteCalls({ watch: true });
    try { await execute({ section: preset.section, dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns: dataset.variables.filter(({ type }) => ['number', 'integer'].includes(type)), methods: state.forecastCompareAvailableMethods, records: [] }); } catch (error) { end(); console.log('NOTRUN', preset.id, error.message.slice(0, 100)); continue; }
    const noted = end().filter(({ name }) => name !== 'getRandomSeed');
    write(preset.id, analysisCode(noted, { dataset, chosen: chosenIn(dataset, JSON.stringify(ownSettings(preset.section, options))), engine: 'x', r }), dataset, noted);
  }
} else {
  const { bindings } = await at('src/generated/bindings/index.js');
  const { generatedPresets } = await at('src/generated/examples.js');
  const { entryPointOf, functionMetadata } = await at('src/generated/run.js');
  const areaOf = ({ area, fn }) => entryPointOf(functionMetadata(H.manifest(area), fn));
  const known = bindings.filter(({ fn }) => !r.rCode(fn, []).unsupported.some(({ code }) => code === 'function'));
  for (const [i, { fn }] of known.entries()) {
    if (only ? !only.startsWith(`${fn}:`) : i % parts != part) continue;
    for (const preset of generatedPresets(`rs:${fn}`)) {
      if (only && preset.id !== only) continue;
      const { dataset } = buildAnalysisDataset(await load(preset));
      const codes = new Map();
      const noted = [];
      let last = null;
      const note = ({ binding, example }, args, value, used) => {
        noted.push({ name: binding.fn, value });
        last = analysisCode([{ area: areaOf(binding), name: binding.fn, args, value }], { dataset, chosen: chosenIn(dataset, JSON.stringify(example)), engine: 'x', models: used.map((values) => ({ values, code: codes.get(values) })), main: binding.fn, r });
        codes.set(value, last);
      };
      try { await H.runExample(preset.generated, dataset, 0, { note }); } catch (error) { console.log('NOTRUN', preset.id, error.message.slice(0, 100)); continue; }
      write(preset.id, last, dataset, noted);
    }
  }
}
console.log('COUNT', JSON.stringify(count));
process.exit(0);
