import test from 'node:test';
import assert from 'node:assert/strict';
import { survivalFlow } from '../src/services/test-wizard/survival.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const N = 90;
const rows = Array.from({ length: N }, (_, i) => {
  const cause = [1, 0, 2, 1, 0, 1][(i * 5 + (i % 7)) % 6];
  return {
    pid: i + 1, time: 1 + (i * 37) % 61, event: cause === 1 ? 1 : 0, dead: cause === 1 ? 'dead' : 'alive', cause, how: ['censored', 'relapse', 'died'][cause], end: ['lost', 'relapse', 'died'][cause],
    arm: i % 2 ? 'new' : 'old', site: 'abc'[(i * 3 + 1) % 7 % 3], code: 1 + (i * 5) % 3, age: 50 + (i * 13) % 30, treated: (i >> 1) % 2,
  };
});
const dataset = {
  rows,
  variables: [variable('pid', 'integer', 'id'), variable('time', 'integer', 'continuous'), variable('event', 'integer', 'nominal'), variable('dead', 'factor', 'nominal', ['alive', 'dead']), variable('cause', 'integer', 'nominal'), variable('how', 'factor', 'nominal', ['censored', 'relapse', 'died']),
    variable('arm', 'factor', 'nominal', ['old', 'new']), variable('site', 'factor', 'nominal', ['a', 'b', 'c']), variable('code', 'integer', 'nominal'), variable('age', 'integer', 'continuous'), variable('treated', 'integer', 'nominal')],
};
const column = (name) => rows.map((row) => row[name]);
const last = (rs, answers, data = dataset) => survivalFlow.steps({ dataset: data, answers, rs }).at(-1);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('survival: every way ends well and every analysis runs', async () => {
  const rs = await flowAreas(survivalFlow);
  const { results, opened, stops } = explore(survivalFlow, dataset, rs, { columns: { time: ['time'], status: ['event', 'dead', 'cause', 'how'], group: ['arm', 'site'] }, several: { covariates: [['age', 'treated'], ['age', 'site', 'code']] } });
  assert.deepEqual([...results.keys()].sort(), ['cause-specific-cox', 'coxph', 'cumulative-incidence', 'fine-gray', 'gray', 'kaplan-meier', 'logrank']);
  assert.ok(opened.has('rmst') && stops.length);
  for (const [name, analysis] of opened) { const result = await runOpened(analysis, dataset); assert.ok(result.values && result.text, name); }
});

test('survival: the values are those of rStats.js, with the event chosen', async () => {
  const rs = await flowAreas(survivalFlow);
  const t = rs.tests;
  const base = { time: 'v-time', status: 'v-dead', event: 'dead', unit: 'one' };
  const run = async (answers, name) => (await runOpened(last(rs, answers).open(name ?? last(rs, answers).test), dataset));
  const groups = { ...base, goal: 'groups', group: 'v-arm' };
  near((await run(groups)).comparison.pValue, t.survdiff(column('time'), column('event'), column('arm')).pValue);
  // The other value as the event gives another result: the choice is what counts.
  const reversed = await run({ ...groups, event: 'alive' });
  near(reversed.comparison.pValue, t.survdiff(column('time'), column('event').map((value) => 1 - value), column('arm')).pValue);
  const rmst = await run({ ...groups, test: 'rmst' }, 'rmst');
  near(rmst.values.difference.estimate, t.rmst2(column('time'), column('event'), column('arm').map((value) => (value === 'new' ? 1 : 0))).difference.estimate);
  const cox = await run({ ...base, goal: 'factors', covariates: ['v-age', 'v-code'] });
  const direct = t.coxph('Surv(time, event) ~ age + factor(code)', { time: column('time'), event: column('event'), age: column('age'), code: column('code') });
  cox.values.coefficients.forEach((value, i) => near(value, direct.coefficients[i]));

  for (const [status, event, censor] of [['v-how', 'relapse', 'censored'], ['v-cause', '1', '0']]) {
    const competing = { time: 'v-time', status, event, censor, unit: 'one' };
    const gray = await run({ ...competing, goal: 'groups', group: 'v-arm' });
    near(gray.values.tests.find((item) => item.cause === event).pValue, t.cuminc(column('time'), column('cause'), { group: column('arm') }).tests.find((item) => item.cause === '1').pValue);
    const factors = { ...competing, goal: 'factors', covariates: ['v-age', 'v-treated'] };
    const fineGray = await run({ ...factors, aim: 'predict' });
    near(fineGray.values.coefficients[0], t.crr(column('time'), column('cause'), rows.map((row) => [row.age, row.treated])).coefficients[0]);
    const cause = await run({ ...factors, aim: 'cause' });
    near(cause.values.coefficients[0], t.coxph('Surv(time, event) ~ age + factor(treated)', { time: column('time'), event: column('event'), age: column('age'), treated: column('treated') }).coefficients[0]);
  }
  // Nobody censored: no value is taken for censoring.
  const everyone = { ...dataset, rows: rows.map((row) => ({ ...row, how: ['other', 'relapse', 'died'][row.cause] })) };
  const answers = { time: 'v-time', status: 'v-how', event: 'relapse', censor: last(rs, { time: 'v-time', status: 'v-how', event: 'relapse' }, everyone).items.at(-1).options.at(-1).value, unit: 'one', goal: 'curve' };
  const free = await runOpened(last(rs, answers, everyone).open(), everyone);
  assert.equal(free.values.curves.length, 3);
  near(free.values.curves.find((item) => item.cause === 'relapse').est.at(-1), column('event').filter(Boolean).length / N);
  // The same with an event that is called "censored": it stays an event.
  const named = { ...dataset, rows: rows.map((row) => ({ ...row, how: ['censored', 'relapse', 'died'][row.cause] })) };
  const kept = await runOpened(last(rs, answers, named).open(), named);
  assert.deepEqual(kept.values.curves.map((item) => item.cause).sort(), ['censored', 'died', 'relapse']);
  near(kept.values.curves.find((item) => item.cause === 'relapse').est.at(-1), column('event').filter(Boolean).length / N);
  const predict = last(rs, { ...answers, goal: 'factors', covariates: ['v-age', 'v-treated'], aim: 'predict' }, named);
  assert.equal(rows.length > 0 && predict.open('fine-gray').example.values['options.cencode'], 'censored_');
});

test('survival: curves that cross are pointed out, and nothing is chosen by them', async () => {
  const rs = await flowAreas(survivalFlow);
  const crossed = { variables: dataset.variables, rows: Array.from({ length: 80 }, (_, i) => ({ time: i % 2 ? 20 + (i % 20) / 4 : i % 4 ? 2 + i / 40 : 60 + i / 40, dead: 'dead', event: i % 9 ? 1 : 0, arm: i % 2 ? 'new' : 'old' })) };
  const apart = { ...crossed, rows: crossed.rows.map((row, i) => ({ ...row, time: (i % 2 ? 40 : 1) + i / 10 })) };
  const answers = { time: 'v-time', status: 'v-event', event: '1', unit: 'one', goal: 'groups', group: 'v-arm' };
  const seen = (data) => last(rs, answers, data).lines.some((line) => line.key === 'survivalSeenCrossing');
  assert.equal(seen(crossed), true);
  assert.equal(seen(apart), false);
  assert.equal(last(rs, answers, crossed).test, 'logrank');
});

test('survival: missing values, one kind of value and empty data do not break it', async () => {
  const rs = await flowAreas(survivalFlow);
  const options = { columns: { time: ['time'], status: ['event', 'how'], group: ['arm'] }, several: { covariates: [['age']] } };
  const gaps = { ...dataset, rows: rows.map((row, i) => ({ ...row, ...(i % 11 ? {} : { time: null }), ...(i % 13 ? {} : { how: null, event: null }), ...(i % 17 ? {} : { arm: null, age: null }) })) };
  const { opened } = explore(survivalFlow, gaps, rs, options);
  assert.ok(!opened.has('rmst'));
  for (const [name, analysis] of opened) assert.ok((await runOpened(analysis, gaps)).values, name);
  for (const change of [() => null, (value, name) => (name === 'time' ? 5 : value), (value, name) => (name === 'event' ? 1 : value), (value, name) => (name === 'time' ? -1 : value), (value, name) => (name === 'time' || name === 'arm' ? value : null)]) {
    explore(survivalFlow, { ...dataset, rows: rows.slice(0, 24).map((row) => Object.fromEntries(Object.entries(row).map(([name, value]) => [name, change(value, name)]))) }, rs, { several: { covariates: [['age', 'treated', 'arm'], ['pid', 'site', 'time', 'dead']] } });
  }
  const odd = survivalFlow.steps({ dataset: { ...dataset, rows: rows.map((row) => ({ ...row, event: 1 })) }, answers: { time: 'v-time', status: 'v-event', event: '1', unit: 'one', goal: 'groups', group: 'v-arm' }, rs }).at(-1);
  assert.equal(odd.test, 'logrank');
  for (const data of [{ rows: [], variables: dataset.variables }, { rows: [], variables: [] }, { rows: rows.slice(0, 1), variables: dataset.variables }]) explore(survivalFlow, data, rs, {});
});

test('survival: the people left out for an empty cell are counted', async () => {
  const rs = await flowAreas(survivalFlow);
  const leftOut = (steps, id) => steps.find((step) => step.id === id).items.flatMap((item) => item.lines ?? []).filter((line) => line.key === 'regressionSeeMissing').map((line) => line.params.count);
  const base = { time: 'v-time', status: 'v-dead', event: 'dead', unit: 'one' };
  const data = { ...dataset, rows: rows.map((row, i) => (i < 2 ? { ...row, time: null } : i < 5 ? { ...row, arm: null } : i < 9 ? { ...row, age: null } : row)) };
  const steps = (answers, about = data) => survivalFlow.steps({ dataset: about, rs, answers: { ...base, ...answers } });
  assert.deepEqual(leftOut(steps({}), 'unit'), [2]);
  assert.deepEqual(leftOut(steps({ goal: 'groups', group: 'v-arm' }), 'group'), [3]);
  const cox = steps({ goal: 'factors', covariates: ['v-age'] }).at(-1);
  assert.deepEqual(cox.lines.map((line) => line.params.count), [84, 4]);
  assert.deepEqual(leftOut(steps({ goal: 'groups', group: 'v-arm' }, dataset), 'group'), []);
});
