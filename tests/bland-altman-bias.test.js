// The tests of bias and the limits without a normal distribution beside a Bland–Altman plot, against R.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/bland-altman/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/bland-altman-bias.json', import.meta.url), 'utf8'));
const variables = ['x', 'y'].map((name) => ({ id: name, name, type: 'number', role: 'continuous' }));
const { analysisOptionDefaults } = notebookApp().options;
async function agreement(options = {}, data = expected.data) {
  const all = { ...analysisOptionDefaults, blandAltmanXVariable: 'x', blandAltmanYVariable: 'y', blandAltmanConfLevel: 0.9, ...options };
  const dataset = { variables, rows: data.x.map((x, i) => ({ x, y: data.y[i] })) };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section: 'bland-altman', options: all, inputSnapshot: { dataset }, result };
}
const close = (values, list) => list.forEach((value, i) => assert.ok(Math.abs(values[i] - value) < 1e-9 * Math.max(1, Math.abs(value)), `${i}: ${values[i]} ≠ ${value}`));

test('fixed and proportional bias, normality and percentiles are those of R', async () => {
  const { bias } = (await agreement()).result;
  assert.equal(bias.n, 44);
  close([bias.fixed.statistic, bias.fixed.df, bias.fixed.p], expected.fixed);
  close([bias.ranks.statistic, bias.ranks.p], expected.ranks);
  close([bias.slope.estimate, ...bias.slope.interval, bias.slope.statistic, bias.slope.df, bias.slope.p], expected.slope);
  close([bias.normal.statistic, bias.normal.p], expected.normal);
  close(Object.values(bias.percentiles), expected.percentiles);
});

test('two methods that differ by the same amount everywhere have nothing to test', async () => {
  const x = [0.1, 0.2, 0.3, 0.7];
  const record = await agreement({}, { x, y: x.map((value) => value + 0.1) });
  assert.equal(record.result.bias, undefined);
  assert.deepEqual(analysisTables(record, 'en').map(({ id }) => id), ['agreementLimits']);
});

test('the tables read in eight languages from a saved record', async () => {
  const saved = JSON.parse(JSON.stringify(await agreement()));
  const few = JSON.parse(JSON.stringify(await agreement({}, { x: expected.data.x.slice(0, 12), y: expected.data.y.slice(0, 12) })));
  for (const locale of RESULT_TABLE_LOCALES) {
    const tables = analysisTables(saved, locale);
    assert.deepEqual(tables.map(({ id, rows }) => [id, rows.length]), [['agreementLimits', 3], ['agreementBias', 4], ['agreementPercentiles', 3]]);
    assert.doesNotMatch(JSON.stringify([tables, analysisTables(few, locale)]), /undefined|NaN|\{\w+\}/);
    assert.match(analysisTables(few, locale)[2].notes.join(), /11/);
  }
});
