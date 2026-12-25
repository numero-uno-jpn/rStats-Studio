// Something that changes during the follow-up in a Cox regression, against R (survival::tmerge and coxph).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/coxph/run.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';
import { shortNames } from '../src/services/result-names.js';
import { notebookApp } from './helpers/notebook-app.js';

const api = await loadRStats();
const expected = JSON.parse(readFileSync(new URL('./fixtures/cox-changes.json', import.meta.url), 'utf8'));
const names = Object.keys(expected.data);
const rows = expected.data.id.map((_, i) => Object.fromEntries(names.map((name) => [name, expected.data[name][i]])));
// v1 id, v2 age, v3 sex, v4 time, v5 status, v6 tx, v7 drug
const variables = names.map((name) => ({ id: name, name, type: name === 'sex' ? 'text' : 'number', role: { id: 'id', sex: 'nominal', status: 'nominal' }[name] ?? 'continuous' }));
const { analysisOptionDefaults } = notebookApp().options;
const BASE = { coxTimeVariable: 'time', coxStatusVariable: 'status', coxEventValue: '1', coxFormula: 'Surv(v4, v5) ~ v2 + v3', coxRobust: false, coxChangeVariables: ['tx'], coxSubgroupVariables: [], coxStrataVariable: '' };
async function cox(options = {}, data = rows) {
  const all = { ...analysisOptionDefaults, ...BASE, ...options };
  const dataset = { variables, rows: data };
  const result = await run({ api, rs: api.core, executionDataset: dataset, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t: createTranslator('en') });
  return { section: 'coxph', options: all, inputSnapshot: { dataset }, result };
}
const same = ({ values: fit }, list) => list.forEach((line, i) => [fit.coefficients[i], (fit.usedRobust ? fit.robustSe : fit.stdError)[i], fit.pValue[i], Math.log(fit.lower[i]), Math.log(fit.upper[i])]
  .forEach((value, j) => assert.ok(Math.abs(value - line[j]) < 1e-6 * Math.max(1, Math.abs(line[j])), `${i}/${j}: ${value} ≠ ${line[j]}`)));

test('one change, and two with strata and robust errors within people, are those of R', async () => {
  const { result } = await cox();
  same(result, expected.plain);
  assert.deepEqual([result.changes.n, result.changes.left, result.values.nevent, result.changes.columns], [200, 0, expected.events, [{ alias: 'v6', n: expected.changed }]]);
  assert.equal(result.rows, null);
  assert.ok(result.phDiagnostics && result.adjustedSurvivalError);
  same((await cox({ coxFormula: 'Surv(v4, v5) ~ v2 + strata(v3)', coxChangeVariables: ['tx', 'drug'], coxRobust: true })).result, [expected.robust[0], expected.robust[1], expected.robust[2]]);
});

test('people are counted, not intervals; rows with gaps are left out; the event can be a word', async () => {
  const data = rows.map((row, i) => ({ ...row, status: row.status ? 'dead' : 'alive', age: i < 5 ? null : row.age, time: i === 9 ? null : row.time }));
  const { changes } = (await cox({ coxEventValue: 'dead' }, data)).result;
  assert.deepEqual([changes.n, changes.left], [194, 6]);
});

test('what cannot be done is said', async () => {
  await assert.rejects(cox({ coxFormula: 'Surv(v4, v5) ~ v2 + v6' }), /must not be in it/);
  await assert.rejects(cox({ coxSubgroupVariables: ['sex'] }), /cannot be used together/);
  await assert.rejects(cox({}, rows.map((row, i) => (i ? row : { ...row, time: 0 }))), /greater than 0/);
  await assert.rejects(cox({}, rows.map((row) => ({ ...row, tx: row.tx === null ? null : row.tx + 1000 }))), /nobody changed/);
});

test('the names in every language, also after it was saved', async () => {
  const record = JSON.parse(JSON.stringify(await cox()));
  assert.deepEqual(shortNames(record, '').map(({ short }) => short), ['v2', 'v3', 'v4', 'v5', 'v6']);
  for (const locale of RESULT_TABLE_LOCALES) {
    const [table, fit] = analysisTables(record, locale);
    assert.match(table.rows.at(-1).name, /tx/);
    assert.equal(fit.rows[0].n, 200);
    assert.doesNotMatch(JSON.stringify(analysisTables(record, locale)), /undefined|NaN|\{\w+\}|after_|coxAfter/);
  }
});
