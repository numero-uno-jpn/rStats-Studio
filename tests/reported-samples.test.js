// What the readers and reviewers of a paper ask for beside the estimate (UI specification §97): who was followed, who is missing
// and where, how many clusters there were, whether the hazards are proportional. And three settings of earlier versions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { notebookApp } from './helpers/notebook-app.js';
import { exampleData, manifest } from './helpers/generated-example.js';
import { analysisPresets, applyPresetColumns, resolvePresetSettings } from '../src/data/analysis-presets.js';
import { analysisTables } from '../src/analyses/registry.js';
import { bindings } from '../src/generated/bindings/index.js';
import { formDefinition } from '../src/generated/definition.js';
import { exampleFormState } from '../src/generated/examples.js';
import { savedForm } from '../src/generated/saved-forms.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';
import { withSharesAsLevels } from '../src/services/forecast-level.js';

const api = await loadRStats();
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9 * Math.max(1, Math.abs(expected)), `${actual} ≠ ${expected}`);
const tableOf = (record, id, locale = 'en') => analysisTables(record, locale).find((table) => table.id === id);

/** The example of an analysis with a dedicated form. `empty`: { column: the rows made empty }. */
async function preset(id, { empty = {}, settings = {} } = {}) {
  const found = analysisPresets.find((item) => item.id === id);
  const loaded = await exampleData(found.data);
  const applied = applyPresetColumns(found, loaded);
  const data = structuredClone(applied?.variables ? applied : loaded);
  for (const [name, places] of Object.entries(empty)) for (const place of places) data.rows[place][name] = null;
  const own = resolvePresetSettings(found, data.variables);
  return { data, record: await notebookApp(data).run(found.section, { ...own, ...settings }) };
}

async function generated(fn, { empty = {} } = {}) {
  const binding = Object.values(bindings).flat().find((item) => item.fn === fn);
  const [overload] = binding.overloads;
  const data = structuredClone(await exampleData(overload.example.data));
  const definition = formDefinition(manifest(binding.area), fn, overload.id);
  const state = exampleFormState({ definition, overload, example: overload.example, variables: data.variables, modelCards: {} });
  for (const [name, places] of Object.entries(empty)) for (const place of places) data.rows[place][name] = null;
  return { data, record: await notebookApp(data).run('rs:' + fn, { generatedForms: { ['rs:' + fn]: state } }) };
}

const readable = (record, id) => {
  for (const locale of RESULT_TABLE_LOCALES) assert.doesNotMatch(JSON.stringify(tableOf(record, id, locale)), /undefined|NaN|\{\w+\}/, `${id} ${locale}`);
};

test('survival: the median follow-up of each group is that with the censoring turned round', async () => {
  const { data, record } = await preset('survival-cohort');
  const table = tableOf(record, 'followUp');
  const times = data.rows.map((row) => row.follow_up_time);
  const fit = api.tests.survfit(times, data.rows.map((row) => 1 - Number(row.event)), { group: data.rows.map((row) => String(row.treatment)) });
  assert.deepEqual(table.rows.map(({ name }) => name), ['0', '1']);
  table.rows.forEach((row, i) => { close(row.median, fit.median[i][0]); assert.equal(row.censored, data.rows.filter((one) => String(one.treatment) === row.name && !Number(one.event)).length); });
  readable(record, 'followUp');
});

test('competing risks: the people still observed at the start are all of them, by group', async () => {
  const { data, record } = await preset('cuminc-cohort');
  const { riskTable } = (record.result.plotData ?? record.result.values.plotData).layers;
  const first = [...new Set(riskTable.map(({ group }) => group))].map((group) => riskTable.find((row) => row.group === group).nRisk);
  assert.equal(first.reduce((sum, count) => sum + count, 0), data.rows.length);
});

test('Cox: the test of proportional hazards is a table, so it goes into the report too', async () => {
  const { record } = await preset('coxph-interaction', { settings: { coxFormula: 'Surv(months, event) ~ treatment + age' } });
  const table = tableOf(record, 'proportional');
  const { phDiagnostics } = record.result;
  assert.equal(table.rows.length, phDiagnostics.rowNames.length);
  assert.equal(table.rows.at(-1).name, 'Global');
  assert.deepEqual(table.rows.map(({ p }) => p), Array.from(phDiagnostics.p));
  assert.match(table.notes[0], /Kaplan/);
  readable(record, 'proportional');
});

test('propensity score: who is missing, by covariate and group, and who has nobody comparable', async () => {
  const { data, record: full } = await preset('propensity-older');
  assert.equal(tableOf(full, 'missing'), undefined);
  const { scores, treat } = full.result.design ?? full.result.values.design ?? {};
  const outside = tableOf(full, 'scores').rows.map((row) => row.outside);
  assert.ok(outside.every(Number.isInteger));
  if (scores) {
    const of = (group) => Array.from(scores).filter((_, i) => treat[i] === group);
    const [low, high] = [Math.max(Math.min(...of(0)), Math.min(...of(1))), Math.min(Math.max(...of(0)), Math.max(...of(1)))];
    assert.deepEqual([...outside].sort(), [0, 1].map((group) => of(group).filter((score) => score < low || score > high).length).sort());
  }
  const treated = data.rows.flatMap((row, i) => (row.treatment === 'treated' ? [i] : []));
  const control = data.rows.flatMap((row, i) => (row.treatment !== 'treated' ? [i] : []));
  const { record } = await preset('propensity-older', { empty: { age: [treated[0], treated[1], control[0]], bmi: [treated[0]] } });
  const table = tableOf(record, 'missing');
  assert.deepEqual(table.rows.map(({ group1, group0 }) => [group1.split(' ')[0], group0.split(' ')[0]]), [['2', '1'], ['1', '0']]);
  readable(record, 'missing');
});

test('difference in differences: missing values by group, and a warning with few clusters', async () => {
  const { record } = await preset('did-programme', { empty: { hba1c: [0, 1], age: [2] } });
  assert.equal(tableOf(record, 'missing').rows.length, 2);
  readable(record, 'missing');
  assert.match(tableOf(record, 'effect').notes.join(' '), /only 16 clusters/);
  const alone = await preset('did-programme', { settings: { didClusterVariable: '' } });
  assert.doesNotMatch(tableOf(alone.record, 'effect').notes.join(' '), /clusters\. With fewer/);
});

test('repeated measurements: the missing values of each time, and the model that uses the others', async () => {
  const complete = analysisTables((await preset('repeated-grades')).record, 'en').flatMap(({ columns }) => columns.map(({ key }) => key));
  assert.equal(complete.includes('missing'), false);
  const { record } = await preset('repeated-grades', { empty: { G1: [0, 1], G2: [1] } });
  const table = analysisTables(record, 'en').find(({ columns }) => columns.some(({ key }) => key === 'missing'));
  assert.deepEqual(table.rows.map(({ missing }) => missing), [2, 1, 0]);
  assert.match(table.notes.join(' '), /mixed model/);
});

test('mixed model and GEE: the clusters of the rows that were used', async () => {
  const mixed = (await generated('lmer', { empty: { outcome: [0] } })).record;
  const [row] = tableOf(mixed, 'clusters').rows;
  assert.deepEqual([row.count, row.min, row.median, row.max], [60, 3, '4', 4]);
  const [between, residual] = [mixed.result.values.varCorr[0].sd[0] ** 2, mixed.result.values.sigma ** 2];
  close(row.share, between / (between + residual));
  readable(mixed, 'clusters');
  const gee = (await generated('geeglm')).record;
  const table = tableOf(gee, 'clusters');
  assert.equal(table.rows[0].count, 60);
  assert.equal('share' in table.rows[0] && table.rows[0].share !== undefined, false);
  assert.match(table.notes.join(' '), /completely at random/);
  assert.doesNotMatch(table.notes.join(' '), /only 60/);
});

test('alpha and omega: the empty answers of each item, and who is left', async () => {
  for (const [fn, words] of [['cronbachAlpha', /these people only/], ['omega', /each pair of items/]]) {
    const { data, record } = await generated(fn, { empty: { G1: [0, 1], G2: [1, 2, 3] } });
    const table = tableOf(record, 'items');
    assert.deepEqual(table.rows.map(({ missing }) => missing), [2, 3, 0]);
    assert.ok(table.notes[0].includes(String(data.rows.length - 4)));
    assert.match(table.notes[1], words);
    readable(record, 'items');
  }
});

test('descriptives: values that differ by rounding only have no interval, and do not stop the rest', async () => {
  const data = structuredClone(await exampleData({ sample: 'student-performance' }));
  const variable = data.variables.find(({ name }) => name === 'G1');
  variable.type = 'number';
  data.rows.forEach((row, i) => { row.G1 = i % 2 ? 0.3 : 0.1 + 0.2; });
  const app = notebookApp(data);
  const record = await app.run('descriptives', { analysisVariable: variable.id });
  assert.ok(record?.result, app.error());
});

test('settings saved by an earlier version: the significance level and the level in percent', () => {
  const form = (fn, values) => savedForm(fn, { values }).values;
  assert.deepEqual(form('tost', { 'options.alpha': 0.01, 'options.confLevel': 0.95 }), { 'options.confLevel': 0.99 });
  assert.deepEqual(form('ICC', { 'options.alpha': 0.05, 'options.confLevel': 0.9 }), { 'options.confLevel': 0.9 });
  assert.deepEqual(form('ICC', { 'options.alpha': 0.1 }), { 'options.confLevel': 0.9 });
  assert.equal(form('powerTTest', { 'options.alpha': 0.01 })['options.alpha'], 0.01);
  assert.deepEqual(withSharesAsLevels({ etsLevel: 95, arimaLevel: 0.9 }), { etsLevel: 0.95, arimaLevel: 0.9 });
});
