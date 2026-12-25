// Sorting the worksheet changes no result (docs/UI_SPECIFICATION.ja.md §47): the categories are taken in their defined order,
// numbers by size and words by their characters, never as the rows bring them. Each example is calculated again with the rows
// the other way round and in another order. Analyses whose question is about the order of the rows are not among them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick } from 'vue';

const { notebookApp } = await import('./helpers/notebook-app.js');
const { sampleDataset } = await import('./helpers/sample-data.js');
const { analysisPresets, applyPresetColumns, builtinDatasets, resolvePresetSettings } = await import('../src/data/analysis-presets.js');
const { presetDatasetToData, presetDatasets } = await import('../src/data/preset-datasets/index.js');

/** The data of an example; only R's data sets are downloaded, so only they may be missing. */
const dataOf = ({ dataset, builtin }) => (dataset ? presetDatasetToData(presetDatasets[dataset]) : builtinDatasets[builtin]());

// Time series, control charts, cumulative results and the search for partners follow the rows; the clusters and maps below start from them.
const BY_ROWS = new Set(['stationarity', 'decomposition', 'spectral-analysis', 'arima', 'ets', 'tscv', 'forecast-comparison', 'meta-cumulative', 'quality-control', 'propensity']);
// Tables with one line for each study: the lines follow the rows, the numbers in them do not.
const BY_STUDY = new Set(['meta', 'meta-influence', 'network-meta', 'publication-bias']);
const lines = (text) => String(text).split('\n').filter((line) => !/^(yi\.f|vi\.f|study labels)/.test(line.trim())).map((line) => line.replace(/^\s*(Omitting |Filled )?([Ss]tudy )?\d+\s+/, '').trim().replace(/\s+/g, ' ')).sort().join('\n');
const FROM_ROWS = ['pca', 'cluster', 'kmeans', 'mds'];

async function resultOf(preset, data) {
  const app = notebookApp(data);
  app.choices.applyDatasetDefaults(data);
  app.section.value = preset.section;
  const settings = { ...resolvePresetSettings(preset, data.variables), multivariateSeed: '11' };
  for (let time = 0; time < 2; time += 1) {
    for (const [name, value] of Object.entries(settings)) if (app.options[name]) app.options[name].value = value;
    await nextTick();
  }
  for (const name of preset.after ?? []) app.choices[name]();
  await nextTick();
  await app.notebook.runAnalysis();
  const result = app.notebook.analysisResult.value?.result;
  assert.ok(result, `${preset.id}: ${app.error()}`);
  const text = result.formattedByLocale?.en ?? result.formatted;
  return { text: BY_STUDY.has(preset.section) ? lines(text) : text, groups: result.groups ?? result.groupSummary };
}
const thin = (data) => ({ ...data, rows: data.rows.length > 90 ? data.rows.filter((_, index) => index % Math.ceil(data.rows.length / 90) === 0) : data.rows });
// Numbers may differ in the last digits: the sums are made in another order.
const words = (text) => String(text).split(/(-?\d+(?:\.\d+)?(?:e[-+]?\d+)?)/i);
function same(a, b) {
  const [x, y] = [words(a.text), words(b.text)];
  return x.length === y.length && JSON.stringify(a.groups?.map?.((g) => g.group ?? g)) === JSON.stringify(b.groups?.map?.((g) => g.group ?? g))
    && x.every((part, index) => part === y[index] || Math.abs(Number(part) - Number(y[index])) <= 0.0011 * Math.max(1, Math.abs(Number(part))));
}

const presets = analysisPresets.filter(({ section, data, settings }) => data && !BY_ROWS.has(section) && !(section === 'multivariate' && FROM_ROWS.includes(settings?.multivariateMethod)));
for (const preset of presets) {
  test(`${preset.id}: the same result with the rows in other orders`, async (t) => {
    let data;
    if (!preset.data.sample) data = dataOf(preset.data);
    else try { data = await sampleDataset(preset.data.sample); } catch (error) { t.skip(error.message); return; }
    data = thin(applyPresetColumns(preset, data));
    const first = await resultOf(preset, data);
    const mixed = data.rows.map((row, index) => [(index * 37) % 101, index, row]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , row]) => row);
    for (const rows of [data.rows.slice().reverse(), mixed]) {
      const again = await resultOf(preset, { ...data, rows });
      assert.ok(same(first, again), `${first.text}\n---\n${again.text}`);
    }
  });
}
