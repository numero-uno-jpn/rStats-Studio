// Subgroups of a Cox regression. Expected values: R 4.5.2, survival::coxph on the same rows (dataset below).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as rs from '@numero-uno-jpn/rstats';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import { run } from '../src/analyses/coxph/run.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { createTranslator } from '../src/i18n/messages.js';
import { loadRStats } from '../src/services/rstats.js';

const api = await loadRStats();
const t = createTranslator('en');
const near = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} ≠ ${expected}`);

let seed = 11;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// v1 id, v2 arm, v3 sex, v4 stage (numbers), v5 age, v6 time, v7 status
const rows = Array.from({ length: 150 }, (_, i) => {
  const [arm, sex, stage, age] = [random() < 0.5 ? 'std' : 'new', random() < 0.5 ? 'F' : 'M', 1 + Math.floor(3 * random()), 40 + Math.floor(40 * random())];
  const hazard = Math.exp((arm === 'new' ? (sex === 'F' ? -1.1 : 0.1) : 0) + 0.3 * stage + 0.02 * (age - 60)) / 20;
  return { id: `p${i}`, arm, sex, stage, age, time: Math.max(1, Math.round(-Math.log(random()) / hazard)), status: random() < 0.75 ? 1 : 0 };
});
const variables = [
  { id: 'id', name: 'id', type: 'text', role: 'id' }, { id: 'arm', name: 'arm', type: 'factor', role: 'nominal', levels: ['std', 'new'] }, { id: 'sex', name: 'sex', label: 'Sex', type: 'text', role: 'nominal' },
  { id: 'stage', name: 'stage', type: 'integer', role: 'ordinal' }, { id: 'age', name: 'age', type: 'integer', role: 'continuous' }, { id: 'time', name: 'time', type: 'number', role: 'continuous' }, { id: 'status', name: 'status', type: 'integer', role: 'nominal' },
];

// n, events, hazard ratio and its limits: all, F, M, stage 1, 2, 3; then χ², df and p of the interactions.
const EXPECTED = [
  [150, 119, 0.6928423436, 0.4767176084, 1.0069494072], [84, 70, 0.5721034886, 0.3467664277, 0.9438699237], [66, 49, 0.7951505833, 0.448668599, 1.4092014719],
  [42, 31, 0.6236751182, 0.2921460494, 1.3314253397], [49, 40, 0.8144320652, 0.4202706195, 1.5782678064], [59, 48, 0.6196518004, 0.330945008, 1.1602179952],
];
const TESTS = [[0.6273791462, 1, 0.4283182931], [0.270077735, 2, 0.8736819532]];
const STRATA = [[42, 31, 0.6242260153, 0.2925113297, 1.3321129085], [49, 40, 0.8157395762, 0.4208714778, 1.5810790022], [59, 48, 0.6080690846, 0.3259299082, 1.1344402654]];
const STRATA_TEST = [0.5414913905, 0.7628104581];

async function cox(options = {}, change = {}) {
  const dataset = { variables: change.variables ?? variables, rows: change.rows ?? rows };
  const all = {
    coxFormula: 'Surv(v6, v7) ~ v2 + v3 + v5', coxEventValue: '1', coxTies: 'efron', coxConfLevel: 0.95, coxRobust: false, coxZphTransform: 'km', coxZphGlobal: true, coxSurvivalConfInt: 0.95, coxSurvivalConfType: 'log',
    coxSubgroupExposureVariable: 'arm', coxSubgroupVariables: ['sex', 'stage'], ...options,
  };
  const result = await run({ api, rs, executionDataset: dataset, executionLocale: 'en', executionOptions: all, getOption: (key) => all[key], locale: { value: 'en' }, t });
  return { section: 'coxph', options: all, inputSnapshot: { dataset }, result };
}
const compare = (list, expected) => {
  assert.equal(list.length, expected.length);
  list.forEach((row, i) => { const [n, events, ...ratio] = expected[i]; assert.deepEqual([row.n, row.events], [n, events]); [row.ratio, row.lower, row.upper].forEach((value, j) => near(value, ratio[j])); });
};

const subgroupsOf = (record, locale) => analysisFigures(record, locale).find(({ id }) => id === 'subgroups');

test('the hazard ratio in each subgroup, and the interactions, are those of R', async () => {
  const { subgroups, values } = (await cox()).result;
  assert.deepEqual(subgroups.contrast, { level: 'new', reference: 'std' });
  assert.deepEqual(subgroups.rows.map(({ level }) => level), [null, 'F', 'M', '1', '2', '3']);
  compare(subgroups.rows, EXPECTED);
  near(subgroups.rows[0].ratio, Math.exp(values.coefficients[0]));
  subgroups.tests.forEach((item, i) => { near(item.statistic, TESTS[i][0]); assert.equal(item.df, TESTS[i][1]); near(item.p, TESTS[i][2]); });
});

test('a column that stratifies the model keeps its own baseline hazards in the test', async () => {
  const { subgroups } = (await cox({ coxFormula: 'Surv(v6, v7) ~ v2 + v5 + strata(v4)', coxSubgroupVariables: ['stage'] })).result;
  compare(subgroups.rows.slice(1), STRATA);
  near(subgroups.tests[0].statistic, STRATA_TEST[0]); near(subgroups.tests[0].p, STRATA_TEST[1]); assert.equal(subgroups.tests[0].df, 2);
});

test('the reference is the one of the main table, whatever the order of the rows', async () => {
  // Without an order of the categories: the engine takes the first in the alphabet, also where "std" comes first.
  const plain = variables.map((item) => (item.id === 'arm' ? { ...item, levels: undefined } : item));
  for (const list of [rows, rows.toReversed()]) {
    const { subgroups, values } = (await cox({}, { variables: plain, rows: list })).result;
    assert.deepEqual(subgroups.contrast, { level: 'std', reference: 'new' });
    near(subgroups.rows[0].ratio, Math.exp(values.coefficients[0]));
    near(subgroups.rows[1].ratio, 1 / EXPECTED[1][2]);
  }
});

test('a numeric comparison, coded 0 and 1 or measured, and names that are alike', async () => {
  const coded = rows.map((row) => ({ ...row, arm: row.arm === 'new' ? 1 : 0 }));
  const numeric = variables.map((item) => (item.id === 'arm' ? { id: 'arm', name: 'arm', type: 'integer', role: 'nominal' } : item));
  const record = await cox({}, { variables: numeric, rows: coded });
  assert.deepEqual(record.result.subgroups.contrast, { level: '1', reference: '0' });
  compare(record.result.subgroups.rows, EXPECTED);
  const factor = (await cox({ coxFormula: 'Surv(v6, v7) ~ v3 + factor(v2) + v5' }, { variables: numeric, rows: coded })).result.subgroups;
  compare(factor.rows, EXPECTED);
  const age = await cox({ coxSubgroupExposureVariable: 'age', coxSubgroupVariables: ['sex'] });
  assert.equal(age.result.subgroups.contrast, null);
  near(age.result.subgroups.rows[0].ratio, Math.exp(age.result.values.coefficients[2]));
  assert.ok(analysisTables(age, 'en').at(-1).notes[0].includes('increase of 1 in age'));
});

test('a subgroup without an event in one arm has its numbers but no ratio; robust errors have no test', async () => {
  const few = rows.map((row) => (row.sex === 'F' && row.arm === 'new' ? { ...row, status: 0 } : row));
  const record = await cox({}, { rows: few });
  const [, women, men] = record.result.subgroups.rows;
  assert.equal(women.ratio, undefined); assert.ok(women.n > 0 && women.events > 0); assert.ok(men.ratio > 0);
  assert.equal(subgroupsOf(record, 'en').payload.layers.rows[1].text, '');
  const robust = await cox({ coxRobust: true });
  assert.ok(robust.result.subgroups.tests.every(({ p }) => p === undefined));
  assert.ok(!analysisTables(robust, 'en').at(-1).columns.some(({ key }) => key === 'p'));
});

test('what cannot be compared is said, and without subgroups nothing changes', async () => {
  await assert.rejects(cox({ coxSubgroupExposureVariable: '' }), /No column is selected for “Subgroups: compared column”/);
  await assert.rejects(cox({ coxFormula: 'Surv(v6, v7) ~ v5' }), /“arm” is compared in subgroups/);
  await assert.rejects(cox({ coxFormula: 'Surv(v6, v7) ~ v2 * v5' }), /“arm” is compared in subgroups/);
  await assert.rejects(cox({ coxFormula: 'Surv(v6, v7) ~ v2 + v3:v5' }), /“Sex” forms the subgroups/);
  await assert.rejects(cox({ coxFormula: 'Surv(v6, v7) ~ v2 + factor(v4)', coxSubgroupExposureVariable: 'stage', coxSubgroupVariables: ['sex'] }), /two categories/);
  const none = await cox({ coxSubgroupVariables: [] });
  assert.equal('subgroups' in none.result, false);
  assert.deepEqual([analysisTables(none, 'en').length, analysisFigures(none, 'en').map(({ id }) => id)], [3, ['hazardRatios']]);
});

test('the table and the figure say what is compared, in every language', async () => {
  const record = JSON.parse(JSON.stringify(await cox()));
  for (const locale of RESULT_TABLE_LOCALES) {
    const table = analysisTables(record, locale).at(-1);
    const figure = subgroupsOf(record, locale);
    assert.deepEqual(table.rows.map(({ name }) => name).slice(1), ['Sex', '\u2003F', '\u2003M', 'stage', '\u20031', '\u20032', '\u20033']);
    assert.deepEqual(figure.payload.layers.rows.map(({ name }) => name).slice(1), ['Sex: F', 'Sex: M', 'stage: 1', 'stage: 2', 'stage: 3']);
    assert.doesNotMatch(JSON.stringify([table, figure]), /undefined|NaN|\{\w+\}|subgroup[A-Z]/);
  }
});
