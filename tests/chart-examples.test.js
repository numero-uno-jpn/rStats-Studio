import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as io from '@numero-uno-jpn/rstats/io';
import { chartBuilderSpec, HORIZONTAL_KINDS } from '../src/charts/chart-builder.js';
import { chartData, chartDataTable, sharedExtent } from '../src/charts/chart-data.js';
import { CHART_KINDS } from '../src/charts/chart-kinds.js';
import { CHART_OPTIONS, chartOptionSections, defaultChartOptions, exampleChartOptions, LOOK_OPTIONS, normalizeChartOptions } from '../src/charts/chart-options.js';
import { CHART_TYPE_GROUPS } from '../src/charts/chart-types.js';
import { applyPresetColumns, presetColumns, resolvePresetSettings, sampleDatasetNames } from '../src/data/analysis-presets.js';
import { chartExampleLabel, chartExampleRequest, chartExamples, chartExamplesFor, TOOL_SETTINGS } from '../src/data/chart-examples.js';
import { presetDatasets, presetDatasetToData } from '../src/data/preset-datasets/index.js';
import { createTranslator } from '../src/i18n/messages.js';
import { buildImportedRows, makeVariables, originalNames, readByExtension } from '../src/services/rstats-io.js';
import { looksLikeDates } from '../src/services/transforms/dates.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const KINDS = [...new Set(CHART_TYPE_GROUPS.flatMap(({ kinds }) => kinds))];
const fixture = (name) => new URL('./fixtures/sample-datasets/' + name, import.meta.url);

/** The example's data as Studio reads them (the sample datasets from their thinned copies). */
function dataOf(example) {
  if (!example.data) return { variables: [], rows: [] };
  if (example.data.dataset) return applyPresetColumns(example, presetDatasetToData(presetDatasets[example.data.dataset]));
  const bytes = new Uint8Array(readFileSync(fixture(example.data.sample + '.csv'))).buffer;
  const { result, kind } = readByExtension(io, bytes, 'csv');
  originalNames(io, bytes, 'csv', {}, result);
  const variables = makeVariables(result, kind);
  return applyPresetColumns(example, { variables, rows: buildImportedRows(result, variables, kind).rows });
}
const numeric = (v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous';
const category = (v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type));

/** The chart as components/ChartBuilder.vue makes it from the request. */
async function draw(example, dataset) {
  const { kind, x, y, group, tool, options } = chartExampleRequest(example, resolvePresetSettings(example, dataset.variables), {});
  const of = (id) => dataset.variables.find((v) => v.id === id);
  const t = (key) => key;
  const payload = await chartData({
    kind, data: dataset.rows, xVariable: of(x), yVariable: of(y), groupVariable: of(group), xCategorical: Boolean(of(x)) && category(of(x)), options, t, rt: t, locale: 'en', resultLocale: 'en',
    sizeVariable: of(options.sizeBy), colorVariable: of(options.colorBy), labelVariable: of(['scatter', 'bubble'].includes(kind) ? options.pointNames : options.labelBy), columnVariables: options.columns.map(of),
    ...tool, responseLevels: kind === 'roc' ? [...new Set(dataset.rows.map((row) => String(row[of(x).name])))] : [],
  });
  return { payload, options };
}

test('every chart type that can be chosen has an example, with an id of its own and data that exist', () => {
  assert.deepEqual(KINDS.filter((kind) => !chartExamplesFor(kind).length), []);
  assert.deepEqual(chartExamples.filter(({ kind }) => !KINDS.includes(kind)), []);
  assert.equal(new Set(chartExamples.map(({ id }) => id)).size, chartExamples.length);
  const catalog = JSON.parse(readFileSync(fixture('catalog.json'), 'utf8')).datasets.map(({ id }) => id);
  for (const { id, data } of chartExamples) {
    if (data?.sample) assert.ok(catalog.includes(data.sample) && sampleDatasetNames[data.sample], id);
    else if (data) assert.ok(presetDatasets[data.dataset], id);
  }
});

test('the columns of every example exist and are of the kind their place takes', () => {
  for (const example of chartExamples.filter(({ data }) => data)) {
    const { variables, rows } = dataOf(example);
    for (const name of presetColumns(example)) assert.ok(variables.some((v) => v.name === name), `${example.id}: no column ${name}`);
    const { x, y, group, options } = chartExampleRequest(example, resolvePresetSettings(example, variables));
    const fits = { numeric, category, any: (v) => v.role !== 'id', time: (v) => looksLikeDates(rows.map((row) => row[v.name])) };
    const slots = CHART_KINDS[example.kind]?.slots ?? {
      x: { kind: ['bar', 'summary', 'box', 'roc'].includes(example.kind) ? 'category' : 'numeric' }, y: { kind: 'numeric', optional: true }, group: { kind: 'category', optional: true },
    };
    for (const [place, slot] of Object.entries(slots)) {
      const ids = place === 'columns' ? options.columns : [{ x, y, group }[place]].filter(Boolean);
      assert.ok(slot.optional || ids.length >= (slot.min ?? 1), `${example.id}: ${place} is empty`);
      for (const id of ids) assert.ok(fits[slot.kind](variables.find((v) => v.id === id)), `${example.id}: ${place}`);
    }
    if (options.sizeBy) assert.ok(numeric(variables.find((v) => v.id === options.sizeBy)), example.id);
  }
});

test('the settings of every example are settings of its chart type, valid, and not a matter of looks', () => {
  for (const example of chartExamples) {
    const { variables } = dataOf(example);
    const { options } = chartExampleRequest(example, resolvePresetSettings(example, variables));
    assert.deepEqual(normalizeChartOptions(options), options, example.id);
    const context = { kind: example.kind, hasGroup: true, groupChosen: true, yChosen: true, numericX: true, numericY: true, columnLevels: [['yes'], ['yes'], ['yes']] };
    const shown = chartOptionSections(context, options).flatMap(({ fields }) => fields.map(({ key }) => key));
    for (const key of Object.keys(example.settings)) {
      if (['x', 'y', 'group', 'columns'].includes(key) || key in TOOL_SETTINGS) continue;
      assert.ok(shown.includes(key), `${example.id}: ${key} is not a setting of this type`);
      assert.ok(!LOOK_OPTIONS.includes(key), `${example.id}: ${key} belongs to the user`);
    }
  }
});

test('every example is computed and drawn from its data, without anything left out or warned about', async () => {
  const Plot = new Proxy({}, { get: () => (...args) => ({ args }) });
  for (const example of chartExamples) {
    const { payload, options } = await draw(example, dataOf(example)).catch((error) => { throw new Error(`${example.id}: ${error.stack}`); });
    assert.ok(chartBuilderSpec(Plot, { width: 640, height: 330, colors: {}, locale: 'en' }, { ...payload, options }).marks.length, example.id);
    assert.ok(chartDataTable(payload, 'Group').rows.length, example.id);
    if (example.data?.dataset || !example.data) assert.doesNotMatch(payload.summary, /left out|could not|later|add up/, example.id);
  }
});

test('the range that panels share holds every point drawn in them', async () => {
  const Plot = new Proxy({}, { get: () => (...args) => ({ args }) });
  for (const example of chartExamples) {
    const { payload, options } = await draw(example, dataOf(example));
    for (const summaryPoints of [options.summaryPoints, true]) {
      const horizontal = HORIZONTAL_KINDS.includes(example.kind) && options.orientation === 'horizontal';
      const [x, y] = ['xExtent', 'yExtent'].map((key) => sharedExtent([payload], key, horizontal));
      const settings = { ...options, summaryPoints };
      if (y) [settings[horizontal ? 'xMin' : 'yMin'], settings[horizontal ? 'xMax' : 'yMax']] = y;
      if (x && payload.needsNumericX) [settings.xMin, settings.xMax] = x;
      assert.equal(chartBuilderSpec(Plot, { width: 640, height: 330, colors: {}, locale: 'en' }, { ...payload, options: settings }).outside, 0, example.id);
    }
  }
});

test('an example puts every setting back to its default but the looks', () => {
  const [histogram] = chartExamplesFor('histogram');
  const mine = { ...defaultChartOptions(), palette: 'gradient', fontSize: 16, grid: false, facetBy: 'gone', title: 'Mine', xMin: 1, xMax: 2, colorMode: 'single', legend: false, cumulative: true, xScale: 'log', refY: 3 };
  const { x, group, tool, options } = chartExampleRequest(histogram, { x: 'a', group: 'b', arrangement: 'stack' }, mine);
  assert.deepEqual([x, group, options.palette, options.fontSize, options.grid, options.arrangement], ['a', 'b', 'gradient', 16, false, 'stack']);
  assert.deepEqual(options, { ...defaultChartOptions(), palette: 'gradient', fontSize: 16, grid: false, arrangement: 'stack' });
  assert.deepEqual(tool, TOOL_SETTINGS);
  assert.deepEqual(exampleChartOptions(undefined, {}), defaultChartOptions());
  assert.deepEqual(LOOK_OPTIONS.filter((key) => !CHART_OPTIONS.some((field) => field.key === key)), []);
});

test('labels and the names of the data made for the charts are there in the eight languages', () => {
  for (const locale of LOCALES) {
    const t = createTranslator(locale);
    for (const example of chartExamples) {
      const label = chartExampleLabel(example, t, locale);
      assert.ok(label && !/undefined|example\./.test(label), `${example.id} ${locale}`);
      if (example.data?.dataset) assert.ok(presetDatasets[example.data.dataset].name[locale], `${example.data.dataset} ${locale}`);
    }
  }
});
