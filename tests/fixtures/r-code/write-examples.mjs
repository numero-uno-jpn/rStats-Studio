// Every example: the code of its run. JS is run again and compared; R goes to one file per example.
import { writeFileSync, mkdirSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
const R = new URL('../../../', import.meta.url).href;
const { ref } = await import(R + 'node_modules/vue/index.mjs');
const { analysisPresets, applyPresetColumns, resolvePresetSettings } = await import(R + 'src/data/analysis-presets.js');
const { useAnalysisOptions } = await import(R + 'src/composables/useAnalysisOptions.js');
const { buildAnalysisDataset } = await import(R + 'src/services/data-definitions.js');
const { exampleData } = await import(R + 'tests/helpers/generated-example.js');
const { execute } = await import(R + 'src/analyses/execute.js');
const { noteCalls } = await import(R + 'src/services/rstats-areas.js');
const { analysisCode } = await import(R + 'src/services/analysis-code.js');
const { bindings } = await import(R + 'src/generated/bindings/index.js');
const { generatedPresets } = await import(R + 'src/generated/examples.js');
const { entryPointOf, functionMetadata } = await import(R + 'src/generated/run.js');
const { manifest } = await import(R + 'tests/helpers/generated-example.js');
const areaOf = ({ area, fn }) => entryPointOf(functionMetadata(manifest(area), fn));
const { runExample } = await import(R + 'tests/helpers/generated-example.js');
// The folder to write to: a new one, nothing in it is deleted.
const S = `${process.argv[2]}/`;
mkdirSync(S, { recursive: true });
const st = useAnalysisOptions(ref({ variables: [], rows: [] }));
const only = process.argv[3];
let n = 0, ok = 0, bad = 0; const gaps = {}, noR = {};
const csv = (names, rows) => [names, ...rows.map((r) => names.map((k) => r[k]))].map((r) => r.map((v) => (v === null || v === undefined ? '' : typeof v === 'number' ? String(v) : `"${String(v).replaceAll('"', '""')}"`)).join(',')).join('\n');
const deps = {};
async function check(id, noted, dataset, chosen) {
  const code = analysisCode(noted, { dataset, chosen, engine: 'x' });
  if (!code) { console.log('-- no code', id); return; }
  n += 1;
  if (only === id) { console.log(code.js); console.log('-----'); console.log(code.r.code); }
  for (const m of code.js.matchAll(/^\/\/ (\w+)\(\): (.*)$/gm)) (gaps[m[1] + ' ' + m[2]] ??= []).push(id);
  for (const m of code.r.code.matchAll(/^# (\w+): (.*)$/gm)) (noR[m[1] + ' ' + m[2]] ??= []).push(id);
  let js = code.js.replace(/^import \{ readFileSync.*$/m, '').replace(/^import \{(.*)\} from '(.*)';$/gm, "const {$1} = await import('$2');").replace(/JSON\.parse\(readFileSync.*\)\.rows/, '__rows');
  const names = [...js.matchAll(/^const (\w+) = (\w+)\(/gm)].map((m) => [m[1], m[2]]);
  const byName = {};
  try {
    const mods = {}; for (const m of js.matchAll(/await import\('(.*?)'\)/g)) mods[m[1]] = await import(R + 'node_modules/@numero-uno-jpn/rstats/dist/entries/' + m[1].split('/').pop() + '.js').catch(() => import(import.meta.resolve ? R + 'node_modules/@numero-uno-jpn/rstats/dist/' + m[1].split('/').pop() + '.js' : ''));
    js = js.replace(/await import\('(.*?)'\)/g, "__mods['$1']");
    const out = new Function('__rows', '__mods', `${js}\nreturn [${names.map(([a]) => a).join(',')}];`)(dataset.rows, mods);
    const plain = (v) => JSON.stringify(v, (k, x) => (typeof x === 'function' ? undefined : typeof x === 'number' && Number.isFinite(x) ? Number(x.toPrecision(9)) : ['formula', 'names', 'coefNames', 'termLabels', 'fixefNames', 'rowNames', 'dataName'].includes(k) ? undefined : x));
    const values = noted.map((c) => c);
    names.forEach(([a, fn], i) => { byName[a] = { name: fn, value: out[i] }; });
    const wrong = names.filter(([, fn], i) => !values.some((c) => c.name === fn && (plain(c.value) === plain(out[i]) || same(c.value, out[i], plain))));
    if (wrong.length) { bad += 1; console.log('DIFF', id, JSON.stringify(wrong.slice(0, 4))); } else ok += 1;
  } catch (e) { bad += 1; console.log('FAIL', id, e.message.slice(0, 200)); }
  if (code.r.any) {
    const cols = code.columns;
    writeFileSync(S + id.replace(/\W/g, '_') + '.R', (code.r.data ? `data <- read.csv(text = ${JSON.stringify(csv(cols, dataset.rows))}, check.names = FALSE, na.strings = "")\n` : '') + code.r.code + '\n');
    writeFileSync(S + id.replace(/\W/g, '_') + '.json', JSON.stringify(Object.fromEntries(Object.entries(byName).map(([a, c]) => [a, { name: c.name, value: numbersOf(c.value) }])), (k, x) => (typeof x === 'function' ? undefined : x)));
  }
}
const idsIn = (options, dataset) => { const text = JSON.stringify(options); return new Set(dataset.variables.filter((v) => text.includes(`"${v.id}"`) || (v.name.length > 1 && text.includes(v.name))).map((v) => v.id)); };
for (const p of analysisPresets) {
  if (only && only !== p.id && only !== 'dedicated') continue;
  const loaded = await exampleData(p.data); const applied = applyPresetColumns(p, loaded); const data = applied?.variables ? applied : loaded;
  const settings = resolvePresetSettings(p, data.variables); const options = { ...structuredClone(st.analysisOptionDefaults), ...settings };
  const { dataset } = buildAnalysisDataset(data);
  const end = noteCalls({ watch: true });
  try { await execute({ section: p.section, dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns: dataset.variables.filter(({ type }) => ['number', 'integer'].includes(type)), methods: st.forecastCompareAvailableMethods, records: [] }); } catch { end(); continue; }
  await check(p.id, end(), dataset, idsIn(settings, dataset));
}
// The analyses with a generated form: one call each, those of a model of another card left out (their code names the gap).
if (only === 'generated') {
  for (const { fn } of bindings) {
    for (const preset of generatedPresets('rs:' + fn)) {
      if (Object.keys(preset.generated.example.models ?? {}).length) continue;
      const loaded = await exampleData(preset.data); const applied = applyPresetColumns(preset, loaded); const data = applied?.variables ? applied : loaded;
      const { dataset } = buildAnalysisDataset(data);
      const made = {};
      let value;
      try { value = await runExample(preset.generated, dataset, 0, made); } catch (error) { console.log('NOT RUN', preset.id, error.message.slice(0, 120)); continue; }
      const text = JSON.stringify(preset.generated.example);
      await check(preset.id, [{ area: areaOf(preset.generated.binding), name: fn, args: made.given, value }], dataset, new Set(dataset.variables.filter(({ name }) => text.includes(name)).map(({ id }) => id)));
    }
  }
}
console.log({ n, ok, bad });
console.log('JS gaps', Object.entries(gaps).map(([k, v]) => `${k} x${v.length} ${v[0]}`).join('\n  '));
console.log('no R', Object.entries(noR).map(([k, v]) => `${k} x${v.length} ${v[0]}`).join('\n  '));
function same(a, b, plain) { const keys = ['coefficients', 'zeta', 'statistic', 'pValue', 'scaling', 'svd', 'ps', 'psNum', 'weights', 'linfct', 'grid', 'stats', 'table', 'balance', 'Balance', 'data', 'loglik', 'deviance', 'values']; const k = keys.filter((x) => a?.[x] !== undefined && typeof a[x] !== 'function' && x !== 'data'); return k.length > 0 && k.every((x) => plain(a[x]) === plain(b[x])); }

function numbersOf(v) { const main = ['coefficients','zeta','estimate','statistic','stat','chisq','pValue','p','confInt','lower','upper','data','table','TE.random','lower.random','sdev','stdError','surv','mean','acf','par','out','scaling','merge','height','points','trend','loglik'];
  const flat = (x, d = 0) => (typeof x === 'number' ? (Number.isFinite(x) ? [x] : []) : x === null || typeof x !== 'object' || d > 4 ? [] : Object.values(x).slice(0, 40).flatMap((y) => flat(y, d + 1)));
  const own = v && typeof v === 'object' && !Array.isArray(v) ? main.filter((k) => v[k] !== undefined).flatMap((k) => flat(v[k])) : flat(v); return (own.length ? own : flat(v)).slice(0, 40); }
