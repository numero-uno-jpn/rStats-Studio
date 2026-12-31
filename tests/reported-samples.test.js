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
import { riskGroupsOf } from '../src/charts/survival.js';
import { savedForm } from '../src/generated/saved-forms.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { loadRStats } from '../src/services/rstats.js';
import { repeatedPairs } from '../src/services/group-tests.js';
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

test('survival: the follow-up counts people with weights too, and gives no interval without a lower limit', async () => {
  const { data: { rows, variables }, record: plain } = await preset('survival-cohort');
  const people = tableOf(plain, 'followUp').rows.map(({ censored }) => censored);
  const data = { rows: rows.map((row, i) => ({ ...row, w: 1 + (i % 3) / 2 })), variables: [...variables, { ...variables.find(({ name }) => name === 'follow_up_time'), id: 'w', name: 'w', label: 'w' }] };
  const { options } = plain;
  const weighted = await notebookApp(data).run('survival', { ...options, survivalWeightsVariable: 'w' });
  assert.deepEqual(tableOf(weighted, 'followUp').rows.map(({ censored }) => censored), people);
  const { record } = await preset('survival-cohort', { settings: { survivalConfType: 'none' } });
  const table = tableOf(record, 'followUp');
  assert.equal(table.columns.some(({ key }) => key === 'limits'), false);
  assert.ok(table.rows.every(({ limits }) => limits === ''));
  // One group with an interval and one without.
  const [first, second] = plain.result.followUp;
  const mixed = { ...plain, result: { ...plain.result, followUp: [{ ...first, median: [14, null, null] }, { ...second, median: [14, 10, null] }] } };
  assert.deepEqual(tableOf(mixed, 'followUp').rows.map(({ limits }) => limits), ['', [10, Infinity]]);
});

test('competing risks: the groups of the numbers at risk stand in the order of the curves', () => {
  const steps = ['2', '2', '3', '10'].map((stratum) => ({ stratum }));
  assert.deepEqual(riskGroupsOf(['10', '2', '3', '10'].map((group) => ({ group })), steps), ['2', '3', '10']);
  assert.deepEqual(riskGroupsOf([{ group: 'Overall' }], [{ stratum: '1' }]), ['Overall']);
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

test('difference in differences: a cluster with people of both groups counts once', async () => {
  const { record } = await preset('did-programme');
  const { did } = record.result;
  const shared = { ...record, result: { ...record.result, did: { ...did, cluster: { ...did.cluster, counts: [24, 24], df: 23 } } } };
  assert.match(tableOf(shared, 'effect').notes.join(' '), /only 24 clusters/);
});

test('only the group is missing: a note below the first table, and no empty table', async () => {
  for (const [id, column] of [['did-programme', 'didGroupVariable'], ['propensity-older', 'psTreatmentVariable']]) {
    const { data, record: full } = await preset(id);
    const { name } = data.variables.find((variable) => variable.id === full.options[column]);
    const { record } = await preset(id, { empty: { [name]: [0, 1] } });
    assert.equal(tableOf(record, 'missing'), undefined, id);
    assert.match(JSON.stringify(analysisTables(record, 'en').map(({ notes }) => notes)), /Rows without a value in .{1,40}: 2/, id);
  }
});

test('repeated measurements in ordered categories: a mixed model for them, not a linear one', async () => {
  const { data } = await preset('repeated-grades');
  const words = ['low', 'middle', 'high'];
  const names = ['G1', 'G2', 'G3'];
  const ordered = { variables: data.variables.map((variable) => (names.includes(variable.name) ? { ...variable, type: 'text', role: 'ordinal', levels: words } : variable)),
    rows: data.rows.map((row, i) => ({ ...row, ...Object.fromEntries(names.map((name) => [name, i === 0 && name === 'G1' ? null : words[Math.min(2, Math.floor(Number(row[name]) / 7))]])) })) };
  const ranked = await notebookApp(ordered).run('repeated', { compareBy: 'rank', repeatedVariables: names.map((name) => data.variables.find((variable) => variable.name === name).id) });
  const notes = JSON.stringify(analysisTables(ranked, 'en').map((table) => table.notes));
  assert.match(notes, /mixed model for ordered categories/);
  assert.doesNotMatch(notes, /linear mixed model/);
});

test('repeated measurements: the missing values of each time, and the model that uses the others', async () => {
  const complete = analysisTables((await preset('repeated-grades')).record, 'en').flatMap(({ columns }) => columns.map(({ key }) => key));
  assert.equal(complete.includes('missing'), false);
  const { record } = await preset('repeated-grades', { empty: { G1: [0, 1], G2: [1] } });
  const table = analysisTables(record, 'en').find(({ columns }) => columns.some(({ key }) => key === 'missing'));
  assert.deepEqual(table.rows.map(({ missing }) => missing), [2, 1, 0]);
  assert.match(table.notes.join(' '), /mixed model/);
});

test('repeated measurements: a pair with the same difference for everyone does not stop the others', async () => {
  const data = structuredClone(await exampleData({ sample: 'student-performance' }));
  const names = ['G1', 'G2', 'G3'];
  const ids = names.map((name) => data.variables.find((variable) => variable.name === name).id);
  data.variables.forEach((variable) => { if (names.includes(variable.name)) variable.type = 'number'; });
  data.rows.forEach((row, i) => { Object.assign(row, { G1: (i % 7) / 10, G2: (i % 7) / 10 + 0.2, G3: i % 5 }); });
  const column = (name) => data.rows.map((row) => row[name]);
  for (const settings of [{ groupsGoal: 'pairs' }, { groupsGoal: 'control', repeatedControl: ids[0] }]) {
    const app = notebookApp(structuredClone(data));
    const record = await app.run('repeated', { compareBy: 'mean', repeatedVariables: ids, repeatedIntervals: true, ...settings });
    assert.ok(record?.result, app.error());
    const { pairs } = record.result.comparisons;
    const table = tableOf(record, 'pairs');
    const tested = pairs.filter(({ pValue }) => pValue !== null);
    assert.deepEqual([pairs.length, tested.length], settings.groupsGoal === 'pairs' ? [3, 2] : [2, 1]);
    const raw = tested.map(({ group1, group2 }) => api.tests.tTest(column(group2), column(group1), { paired: true, confLevel: 1 - 0.05 / tested.length }));
    const adjusted = api.tests.pAdjust(raw.map(({ pValue }) => pValue), { method: record.result.comparisons.pAdjustMethod });
    tested.forEach((pair, i) => { close(pair.pValue, adjusted[i]); pair.confInt.forEach((limit, side) => close(limit, raw[i].confInt[side])); });
    assert.equal(table.rows.filter(({ p }) => p === '—').length, 1);
    assert.match(table.notes.join(' '), /same for everyone/);
    readable(record, 'pairs');
  }
  // When no pair varies, the message is the translated one.
  data.rows.forEach((row) => { row.G3 = row.G1 + 0.5; });
  for (const settings of [{ groupsGoal: 'pairs' }, { groupsGoal: 'control', repeatedControl: ids[0] }]) {
    const app = notebookApp(structuredClone(data));
    await app.run('repeated', { compareBy: 'mean', repeatedVariables: ids, ...settings });
    assert.match(app.error(), /The values do not vary/);
  }
  // Without such a pair the test of all of them at once is used as before, with no other call for the code of the report.
  const rows = data.rows.map((row, i) => [i % 5, (i * 3) % 7, (i * 5) % 11]);
  const called = [];
  const tests = new Proxy({}, { get: (_, name) => (...values) => { called.push(name); return api.tests[name](...values); } });
  const { pairs } = repeatedPairs(rows, names, 't', tests);
  assert.deepEqual(called, ['pairwiseTTest']);
  const one = api.tests.pAdjust([[0, 1], [0, 2], [1, 2]].map(([a, b]) => api.tests.tTest(rows.map((row) => row[b]), rows.map((row) => row[a]), { paired: true }).pValue), { method: 'holm' });
  pairs.forEach(({ pValue }, i) => close(pValue, one[i]));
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
