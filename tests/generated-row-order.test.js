import test from 'node:test';
import assert from 'node:assert/strict';
import { bindings } from '../src/generated/bindings/index.js';
import { generatedPresets } from '../src/generated/examples.js';
import { ROW_ORDER_FREE, readsRowOrder } from '../src/generated/row-order.js';
import { applyPresetColumns } from '../src/data/analysis-presets.js';
import { exampleData, runExample } from './helpers/generated-example.js';
import { otherOrders, sameResult } from './helpers/row-order.js';
import { sampleDataset } from './helpers/sample-data.js';

const bindingOf = (fn) => bindings.find((binding) => binding.fn === fn);
const examplesOf = (fn) => generatedPresets('rs:' + fn).filter((preset) => preset.data);

test('a function depends on the order of the rows unless it is known not to; fitted models and time series always do', () => {
  assert.ok(['qcc', 'mqcc', 'cusum', 'ewma', 'runmed', 'diff', 'lm', 'lmResiduals', 'runsTest', 'acf'].filter(bindingOf).every((fn) => readsRowOrder(bindingOf(fn))));
  assert.deepEqual([...ROW_ORDER_FREE].filter((fn) => !bindingOf(fn) || bindingOf(fn).fits || bindingOf(fn).area === 'timeseries' || !examplesOf(fn).length), []);
});

test('the functions listed give the same result with the rows in other orders', async (t) => {
  try {
    await sampleDataset('palmer-penguins');
  } catch (error) {
    t.skip('the rStats.js sample datasets could not be downloaded: ' + error.message);
    return;
  }
  const changed = [];
  for (const fn of ROW_ORDER_FREE) {
    for (const preset of examplesOf(fn)) {
      const dataset = applyPresetColumns(preset, await exampleData(preset.data));
      const first = await runExample(preset.generated, dataset);
      for (const rows of otherOrders(dataset.rows)) {
        if (!(await sameResult(first, await runExample(preset.generated, { ...dataset, rows })))) { changed.push(fn); break; }
      }
    }
  }
  assert.deepEqual(changed, []);
});
