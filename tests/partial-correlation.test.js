// Partial correlations against R: the correlation of the residuals, and the test of the linear model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/correlation-regression/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { unusableColumns } from '../src/services/analysis-dependencies.js';
import { loadRStats } from '../src/services/rstats.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/partial-correlation.json', import.meta.url), 'utf8'));
const names = Object.keys(expected.data);
const rows = expected.data.a.map((_, i) => Object.fromEntries(names.map((name) => [name, expected.data[name][i]])));
const variables = names.map((name) => ({ id: name, name, type: name === 'site' ? 'text' : 'number', role: name === 'site' ? 'nominal' : 'continuous' }));
const { analysisOptionDefaults } = notebookApp().options;
async function correlation(options, data = rows) {
  const all = { ...analysisOptionDefaults, outcomeVariable: 'a', predictorVariable: 'b', correlationMethod: 'pearson', ...options };
  const dataset = { variables, rows: data };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionSection: 'correlation', executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section: 'correlation', options: all, inputSnapshot: { dataset }, result };
}
const compare = ({ r, t, df, p, unadjusted }, list) => [r, t, df, p, unadjusted.r, unadjusted.p].forEach((value, i) => assert.ok(Math.abs(value - list[i]) < 1e-9 * Math.max(1, Math.abs(list[i])), `${i}: ${value} ≠ ${list[i]}`));

test('Pearson with a number and a category held equal, Spearman with a number, as in R', async () => {
  const { partial } = (await correlation({ correlationAdjustVariables: ['age', 'site'] })).result;
  compare(partial, expected.pearson);
  assert.deepEqual([partial.n, partial.left], [58, 2]);
  compare((await correlation({ correlationMethod: 'spearman', correlationAdjustVariables: ['age'] })).result.partial, expected.spearman);
});

test('one-sided tests share the two-sided p-value', async () => {
  const [both, more, less] = await Promise.all(['two.sided', 'greater', 'less'].map(async (correlationAlternative) => (await correlation({ correlationAlternative, correlationAdjustVariables: ['age'] })).result.partial));
  assert.ok(Math.abs(more.p + less.p - 1) < 1e-12);
  assert.ok(Math.abs(2 * Math.min(more.p, less.p) - both.p) < 1e-12);
});

test('nothing to hold equal, Kendall, the variables themselves, and what cannot be found', async () => {
  for (const options of [{ correlationAdjustVariables: [] }, { correlationMethod: 'kendall', correlationAdjustVariables: ['age'] }, { correlationAdjustVariables: ['a'] }]) {
    const record = await correlation(options);
    assert.equal('partial' in record.result, false);
    assert.deepEqual(analysisTables(record, 'en'), []);
  }
  await assert.rejects(correlation({ correlationAdjustVariables: ['age'] }, rows.map((row) => ({ ...row, age: row.b === null ? 1 : row.b * 2 }))), /partial correlation cannot be found/);
  await assert.rejects(correlation({ correlationAdjustVariables: ['age'] }, rows.map((row, i) => (i < 3 ? row : { ...row, age: null }))), /partial correlation cannot be found/);
  assert.equal(unusableColumns('correlation', { outcomeVariable: 'a', predictorVariable: 'b', correlationMethod: 'pearson', correlationAdjustVariables: ['gone'] }, { variables }).length, 1);
});

test('the table in every language, also after it was saved', async () => {
  const record = JSON.parse(JSON.stringify(await correlation({ correlationAdjustVariables: ['age', 'site'] })));
  for (const locale of RESULT_TABLE_LOCALES) {
    const [table] = analysisTables(record, locale);
    assert.match(table.rows[0].name, /age, site/);
    assert.doesNotMatch(JSON.stringify(table), /undefined|NaN|\{\w+\}|partial[A-Z]/);
  }
});
