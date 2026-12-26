// Every example: the code of its run (docs/UI_SPECIFICATION.ja.md §82), run again and compared with the result of the app.
// node tests/fixtures/calc-code/check-examples.mjs <dedicated|generated> <part> <parts> [id of one example, whose code is shown]
// DIFF: a value is not there again (how many, and the first ones); GAP: a call without code; FAIL: the code does not run.
const R = new URL('../../../', import.meta.url).href;
const [, , what, part, parts, only] = process.argv;
const H = await import(R + 'tests/helpers/generated-example.js');
const { buildAnalysisDataset } = await import(R + 'src/services/data-definitions.js');
const { analysisPresets, applyPresetColumns, resolvePresetSettings } = await import(R + 'src/data/analysis-presets.js');
const { analysisCode } = await import(R + 'src/services/analysis-code.js');
const { noteCalls } = await import(R + 'src/services/rstats-areas.js');
const { createRequire } = await import('node:module');
const { pathToFileURL } = await import('node:url');
const resolveFrom = createRequire(R + 'package.json');
const count = { same: 0, diff: 0, fail: 0, nocode: 0, gaps: 0 };
const plain = (v) => JSON.stringify(v, (k, x) => (typeof x === 'function' || ['formula', 'names', 'coefNames', 'termLabels', 'fixefNames', 'rowNames', 'dataName', 'call'].includes(k) ? undefined : ArrayBuffer.isView(x) ? Array.from(x) : typeof x === 'number' && Number.isFinite(x) ? Number(x.toPrecision(9)) : x));
async function check(id, code, dataset, noted) {
  if (!code) { count.nocode += 1; console.log('NOCODE', id); return; }
  if (only) console.log(code.js);
  const gaps = [...code.js.matchAll(/^\/\/ (\w+\(\): .*)$/gm)].map((m) => m[1]);
  if (gaps.length) { count.gaps += 1; console.log('GAP', id, [...new Set(gaps)].join(' | ')); }
  const mods = {};
  for (const m of code.js.matchAll(/^import \{.*\} from '(@numero-uno-jpn\/rstats\/(\w+))';$/gm)) {
    let at; try { at = pathToFileURL(resolveFrom.resolve(m[1])).href; } catch { at = R + 'node_modules/@numero-uno-jpn/rstats/dist/entries/' + m[2] + '.js'; }
    mods[m[2]] = await import(at);
  }
  const js = code.js.replace(/^import \{ readFileSync.*$/m, '').replace(/^import (\{.*\}) from '.*\/(\w+)';$/gm, "const $1 = __mods['$2'];").replace(/JSON\.parse\(readFileSync.*\)\.rows/, '__rows');
  const names = [...js.matchAll(/^const (\w+) = (\w+)\(/gm)].map((m) => [m[1], m[2]]);
  try {
    const out = new Function('__rows', '__mods', js + '\nreturn [' + names.map(([a]) => a).join(',') + '];')(JSON.parse(JSON.stringify(dataset.rows)), mods);
    const wrong = noted.filter((c) => names.some(([, f]) => f === c.name) && !names.some(([, f], j) => f === c.name && plain(out[j]) === plain(c.value))).map((c) => c.name);
    if (wrong.length) { count.diff += 1; console.log('DIFF', id, [...new Set(wrong)].map((f) => f + ' ' + noted.filter((c) => c.name === f && !names.some(([, g], j) => g === f && plain(out[j]) === plain(c.value))).map((c) => names.flatMap(([, g], j) => (g === f ? [where(c.value, out[j])] : [])).sort((a, b) => a[0] - b[0])[0]).join(' ~ ')).join(' ; ')); } else count.same += 1;
  } catch (e) { count.fail += 1; console.log('FAIL', id, e.message.slice(0, 160)); }
}
function where(a, b) { const A = JSON.parse(plain(a) ?? 'null'), B = JSON.parse(plain(b) ?? 'null'); const found = []; const go = (x, y, path) => { if (/(\.data$|\.data\.|formulaInfo|fitOptions)/.test(path) || JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) go(x[k], y[k], path + '.' + k); } else found.push(path + '=' + String(JSON.stringify(x)).slice(0, 25) + '/' + String(JSON.stringify(y)).slice(0, 25)); }; go(A, B, ''); const real = found.filter((t) => !/_x[0-9a-f]+_/.test(t)); return [real.length, real.slice(0, 3).join(', ')]; }
const load = async (p) => { const loaded = await H.exampleData(p.data); const applied = applyPresetColumns(p, loaded); return applied?.variables ? applied : loaded; };
if (what === 'dedicated') {
  const { ref } = await import(R + 'node_modules/vue/index.mjs');
  const { useAnalysisOptions } = await import(R + 'src/composables/useAnalysisOptions.js');
  const { coxFormulaOf, glmFormulaOf } = await import(R + 'src/services/model-formulas.js');
  const { execute } = await import(R + 'src/analyses/execute.js');
  const st = useAnalysisOptions(ref({ variables: [], rows: [] }));
  for (const [i, p] of analysisPresets.entries()) {
    if (only ? p.id !== only : i % parts != part) continue;
    const data = await load(p); const { dataset } = buildAnalysisDataset(data);
    const options = { ...structuredClone(st.analysisOptionDefaults), ...resolvePresetSettings(p, data.variables) };
    // As the form builds them.
    if (p.after?.includes('buildGlmFormula')) options.glmFormula = glmFormulaOf(options, data);
    if (p.after?.includes('buildCoxFormula')) options.coxFormula = coxFormulaOf(options, data);
    const end = noteCalls({ watch: true });
    let result; try { ({ result } = await execute({ section: p.section, dataset, options, sourceRows: data.rows, locale: 'en', executionLocale: 'en', numericColumns: dataset.variables.filter(({ type }) => ['number', 'integer'].includes(type)), methods: st.forecastCompareAvailableMethods, records: [] })); } catch (e) { end(); console.log("NOTRUN", p.id, e.message.slice(0, 90)); continue; }
    await check(p.id, result.code, dataset, end().filter(({ area }) => !['plot', 'format', 'locales', 'io'].includes(area)));
  }
} else {
  const { bindings } = await import(R + 'src/generated/bindings/index.js');
  const { generatedPresets } = await import(R + 'src/generated/examples.js');
  const { entryPointOf, functionMetadata } = await import(R + 'src/generated/run.js');
  const areaOf = ({ area, fn }) => entryPointOf(functionMetadata(H.manifest(area), fn));
  for (const [i, { fn }] of bindings.entries()) {
    if (only ? !only.startsWith(fn + ':') : i % parts != part) continue;
    for (const p of generatedPresets('rs:' + fn)) {
      if (only && p.id !== only) continue;
      const { dataset } = buildAnalysisDataset(await load(p));
      const codes = new Map();
      let last = null;
      const note = ({ binding, example }, given, value, used) => {
        const text = JSON.stringify(example);
        const chosen = new Set(dataset.variables.filter(({ name }) => text.includes(JSON.stringify(name)) || (name.length > 2 && text.includes(name))).map(({ id }) => id));
        last = analysisCode([{ area: areaOf(binding), name: binding.fn, args: given, value }], { dataset, chosen, engine: 'x', models: used.map((values) => ({ values, code: codes.get(values) })), main: binding.fn });
        codes.set(value, last);
      };
      let value;
      try { value = await H.runExample(p.generated, dataset, 0, { note }); } catch (e) { console.log('NOTRUN', p.id, e.message.slice(0, 100)); continue; }
      await check(p.id, last, dataset, [{ name: fn, value }]);
    }
  }
}
console.log('COUNT', JSON.stringify(count));
