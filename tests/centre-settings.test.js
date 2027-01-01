// What the project keeps of Table 1 and the chart builder (composables/useCentreSettings.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextTick, ref, shallowRef } from 'vue';
import { chartRequestOf, useCentreSettings } from '../src/composables/useCentreSettings.js';
import { TOOL_SETTINGS } from '../src/data/chart-examples.js';
import { normalizeTableOne } from '../src/services/table-one-settings.js';

const open = (id) => {
  const ctx = { chartRequest: ref(null), chartView: shallowRef(null), dataset: ref({ id, variables: [], rows: [] }), section: ref('data') };
  return { ...ctx, centre: useCentreSettings(ctx) };
};
const project = (views) => ({ views: JSON.parse(JSON.stringify(views)), reportItems: [] });

test('Table 1 and the last chart go from one browser to another', () => {
  const from = open('from');
  const settings = { ...normalizeTableOne({}), targets: [{ column: 'a', type: 'continuous' }] };
  from.centre.keepTableOne('from', settings);
  from.centre.keepChart({ kind: 'scatter', x: 'a', y: 'b', group: '', options: { facetBy: 'c' }, tool: { ...TOOL_SETTINGS, lagMax: 3 } });
  const to = open('to');
  to.centre.applyViews(project(from.centre.currentViews()));
  assert.deepEqual(to.centre.currentViews(), from.centre.currentViews());
  assert.deepEqual(to.centre.currentViews().tableOne.targets, settings.targets);
  assert.equal(to.chartRequest.value.options.facetBy, 'c');
  assert.equal(to.chartRequest.value.tool.lagMax, 3);
  assert.equal(to.centre.tableOneVersion.value, 1);
});

test('only a change of Table 1 counts as one, and the chart is that of the present data', async () => {
  const { centre, dataset, section } = open('now');
  centre.keepTableOne('now', normalizeTableOne({}));
  assert.equal(centre.centreEdits.value, 0);
  centre.keepTableOne('now', normalizeTableOne({ targets: [{ column: 'a' }] }));
  assert.equal(centre.centreEdits.value, 1);
  centre.keepChart({ kind: 'consort', x: '', y: '', group: '' });
  assert.equal(centre.centreEdits.value, 1);
  dataset.value = { ...dataset.value, id: 'other' };
  await nextTick();
  assert.equal(centre.currentViews().chart, undefined);
  centre.keepChart({ kind: 'consort', x: '', y: '', group: '' });
  section.value = 'chart';
  dataset.value = { ...dataset.value, id: 'third' };
  await nextTick();
  assert.equal(centre.currentViews().chart.kind, 'consort');
});

test('a work saved before its Table 1 was made does not empty the one the browser remembers', () => {
  const { centre } = open('later');
  const before = project(centre.currentViews());
  assert.equal(before.views.tableOne, undefined);
  centre.keepTableOne('later', normalizeTableOne({ targets: [{ column: 'a' }] }));
  centre.applyViews(before);
  assert.equal(centre.currentViews().tableOne.targets.length, 1);
});

test('a project without them leaves what the browser remembers; unknown charts and settings are not taken', () => {
  const { centre, chartRequest } = open('kept');
  centre.keepTableOne('kept', normalizeTableOne({ targets: [{ column: 'a' }] }));
  centre.applyViews({});
  assert.equal(centre.currentViews().tableOne.targets.length, 1);
  assert.equal(chartRequest.value, null);
  assert.equal(chartRequestOf({ kind: 'constructor' }), null);
  const read = chartRequestOf({ kind: 'bar', x: 5, options: { palette: '<script>', facetBy: 7 }, tool: { lagMax: {} } });
  assert.deepEqual([read.x, read.options.facetBy, read.tool.lagMax], ['', '', '']);
  assert.notEqual(read.options.palette, '<script>');
  assert.deepEqual(normalizeTableOne({ targets: 'x', continuousOrder: {} }).targets, []);
});
