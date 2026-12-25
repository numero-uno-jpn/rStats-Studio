// The propensity score analysis against rStats.js called directly, and the cases in which there is no answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { propensityDesign } from '../src/analyses/propensity/design.js';
import { format } from '../src/analyses/propensity/format.js';
import { run } from '../src/analyses/propensity/run.js';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import dataset from '../src/data/preset-datasets/treated-older-patients.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { resultMatrix } from '../src/services/result-table.js';
import { loadRStats, loadRStatsArea } from '../src/services/rstats.js';

const api = await loadRStats();
const causal = await loadRStatsArea('causal');
const names = dataset.variables.map(({ name }) => name);
const rows = dataset.rows.map((row) => (Array.isArray(row) ? Object.fromEntries(names.map((name, i) => [name, row[i]])) : row));
const variables = names.map((name) => (typeof rows[0][name] === 'number' ? { id: name, name, type: 'number', role: 'continuous' } : { id: name, name, type: 'text', role: 'nominal' }));
const DEFAULTS = {
  psTreatmentVariable: 'treatment', psTreatedValue: 'treated', psCovariates: ['age', 'sex', 'bmi', 'diabetes', 'systolic'], psMethod: 'match', psMatchEstimand: 'ATT', psMatchRatio: 1, psCaliper: 0.2,
  psWeightEstimand: 'ATE', psWeightMethod: 'glm', psWeightLink: 'logit', psStabilize: false, psTrim: '0', psTrimLower: false,
};
const execute = async (options = {}, data = rows, locale = 'en') => {
  const all = { ...DEFAULTS, ...options };
  const result = await run({ executionDataset: { variables, rows: data }, executionLocale: locale, getOption: (key) => all[key], rs: api.core, t: createTranslator(locale) });
  return { section: 'propensity', options: all, inputSnapshot: { dataset: { variables } }, result };
};
const saved = (record) => JSON.parse(JSON.stringify(record));
const close = (actual, expected) => actual.forEach((value, i) => assert.ok(Math.abs(value - expected[i]) < 1e-10, `${value} ≠ ${expected[i]}`));
const directly = (options, treated = 'treated', data = rows) => {
  const tr = data.map((row) => (row.treatment === treated ? 1 : 0));
  const x = { age: data.map((row) => row.age), sex: data.map((row) => row.sex), bmi: data.map((row) => row.bmi), diabetes: data.map((row) => row.diabetes), systolic: data.map((row) => row.systolic) };
  return { tr, x, fit: causal.weightit(tr, x, options) };
};

test('matching: the pairs, the weights and the balance are those of the engine', async () => {
  const { result: { design, values } } = await execute();
  const { tr, x, fit } = directly({ estimand: 'ATT' });
  api.core.setSeed(20260101);
  const pairs = causal.match(tr, api.core.qlogis(fit.ps), { estimand: 'ATT', M: 1, caliper: 0.2 });
  assert.deepEqual(design.pairs.treated, pairs.indexTreated.map((at) => at - 1));
  assert.deepEqual(design.pairs.control, pairs.indexControl.map((at) => at - 1));
  close(design.weights, causal.matchWeights(pairs));
  close(values.diffAdj.map(Math.abs), causal.balTab(tr, x, { match: pairs, binary: 'std' }).diffAdj.map(Math.abs));
  assert.deepEqual(design.groups.map(({ n, kept }) => [n, kept]), [[171, 64], [69, 64]]);
  // Treated over control, as the note says.
  const variance = (group) => { const ages = rows.filter((row) => row.treatment === group).map((row) => row.age); const mean = ages.reduce((a, b) => a + b) / ages.length; return ages.reduce((sum, age) => sum + (age - mean) ** 2, 0) / (ages.length - 1); };
  close([design.terms[0].ratioBefore], [variance('treated') / variance('control')]);
  // The means of the pairs, by hand.
  const mean = (at) => at.reduce((sum, i) => sum + rows[i].age, 0) / at.length;
  close(design.terms[0].after.map((group) => group.mean), [mean(design.pairs.control), mean(design.pairs.treated)]);
});

test('two partners each: the weights of the partners are one half', async () => {
  const { result: { design } } = await execute({ psMatchRatio: 2 });
  assert.equal(design.pairs.treated.length, 2 * design.groups[1].kept);
  assert.deepEqual([...new Set(design.weights.filter((_, i) => design.treat[i] === 0 && design.weights[i] > 0))], [0.5]);
});

for (const [name, options, engine] of [
  ['regression, everybody', {}, { estimand: 'ATE' }],
  ['stabilized', { psStabilize: true }, { estimand: 'ATE', stabilize: true }],
  ['stabilized does not reach another estimand', { psStabilize: true, psWeightEstimand: 'ATT' }, { estimand: 'ATT' }],
  ['overlap weights, probit', { psWeightEstimand: 'ATO', psWeightLink: 'probit' }, { estimand: 'ATO', link: 'probit' }],
  ['covariate balancing', { psWeightMethod: 'cbps' }, { method: 'cbps' }],
  ['tilting', { psWeightMethod: 'ipt', psWeightEstimand: 'ATC' }, { method: 'ipt', estimand: 'ATC' }],
  ['entropy balancing', { psWeightMethod: 'ebal' }, { method: 'ebal' }],
]) {
  test(`weighting, ${name}: the weights, their summary and the balance are those of the engine`, async () => {
    const { result: { design, values } } = await execute({ psMethod: 'weight', ...options });
    const { tr, x, fit } = directly(engine);
    close(design.weights, fit.weights);
    const summary = causal.weightSummary(fit);
    close(design.groups.map(({ weights }) => weights.ess), [summary.control.ess, summary.treated.ess]);
    close(values.diffAdj.map(Math.abs), causal.balTab(tr, x, { weightit: fit, binary: 'std' }).diffAdj.map(Math.abs));
    assert.equal(design.scores === null || design.scores === undefined, engine.method === 'ebal');
  });
}

test('a limit on the weights lowers them and leaves nobody out', async () => {
  const free = (await execute({ psMethod: 'weight' })).result.design.weights;
  const { design } = (await execute({ psMethod: 'weight', psTrim: '0.05' })).result;
  close(design.weights, causal.trimWeights(directly({ estimand: 'ATE' }).fit, { at: 0.95, lower: false }).weights);
  assert.ok(Math.max(...design.weights) < Math.max(...free));
  assert.ok(design.weights.every((weight) => weight > 0));
});

test('the other value as treated: the differences change their sign, and ATT becomes ATC', async () => {
  const one = (await execute({ psMethod: 'weight', psWeightEstimand: 'ATT' })).result.design;
  const other = (await execute({ psMethod: 'weight', psWeightEstimand: 'ATC', psTreatedValue: 'control' })).result.design;
  one.terms.forEach((term, i) => { assert.ok(Math.abs(term.smdBefore + other.terms[i].smdBefore) < 1e-8); });
  one.weights.forEach((weight, i) => assert.ok(Math.abs(weight - other.weights[i]) < 1e-6));
});

test('rows without a covariate are left out, and the others keep their places', async () => {
  const gaps = rows.map((row, i) => (i % 10 === 3 ? { ...row, bmi: null } : row));
  const record = await execute({}, gaps);
  const { design } = record.result;
  assert.deepEqual(design.places, [...rows.keys()].filter((i) => i % 10 !== 3));
  close(design.weights, (await execute({}, gaps.filter((row) => row.bmi !== null))).result.design.weights);
  assert.ok(analysisTables(record, 'en')[0].notes.includes('Rows left out: 24'));
});

test('no answer is given where there is none, and the reason is named', async () => {
  const same = (change) => rows.map((row, i) => ({ ...row, ...change(row, i) }));
  await assert.rejects(execute({}, same(() => ({ bmi: 22 }))), /“bmi” has the same value for everybody/);
  await assert.rejects(execute({}, same((row, i) => ({ bmi: row.treatment === 'treated' ? 40 + (i % 5) : 20 + (i % 7) }))), /“bmi” alone tells the two groups apart/);
  await assert.rejects(execute({}, same((row) => ({ sex: row.treatment === 'treated' ? 'a' : 'b' }))), /“sex” alone tells the two groups apart/);
  await assert.rejects(execute({ psCaliper: 1e-12 }), /Nobody found enough partners/);
  await assert.rejects(execute({ psCovariates: [] }), /at least one covariate/);
  await assert.rejects(execute({ psTreatedValue: '' }), /value that means treated/);
  await assert.rejects(execute({ psMatchRatio: 1.5 }), /whole number/);
  await assert.rejects(execute({ psCaliper: 0 }), /above 0/);
  await assert.rejects(execute({ psMethod: 'weight', psWeightMethod: 'ebal', psWeightEstimand: 'ATO' }), /ATO/);
  await assert.rejects(execute({ psTreatmentVariable: 'sex', psTreatedValue: 'male' }, same((row, i) => ({ sex: ['a', 'b', 'c'][i % 3] }))), /3 groups/);
  // Together two columns tell the groups apart, neither does alone.
  const apart = Array.from({ length: 80 }, (_, i) => ({ g: i % 2 ? 't' : 'c', a: (i * 7) % 11, b: (i * 7) % 11 + (i % 2 ? 1 : -1) }));
  const [a, b] = ['a', 'b'].map((name) => ({ id: name, name, type: 'number', role: 'continuous' }));
  await assert.rejects(propensityDesign({ rows: apart, treatment: { name: 'g' }, levels: ['c', 't'], covariates: [a, b], core: api.core, settings: { method: 'match', estimand: 'ATT', ratio: 1, caliper: 0.2 } }), { key: 'certain' });
});

test('the tables and figures of a saved record, in every language', async () => {
  const records = [await execute(), await execute({ psMethod: 'weight', psStabilize: true, psTrim: '0.05', psTrimLower: true }), await execute({ psMethod: 'weight', psWeightMethod: 'ebal' })].map(saved);
  for (const locale of RESULT_TABLE_LOCALES) {
    records.forEach((record, i) => {
      const tables = analysisTables(record, locale);
      assert.deepEqual(tables.map(({ id }) => id), [['people', 'balance', 'background', 'scores'], ['people', 'balance', 'background', 'weights', 'scores'], ['people', 'balance', 'background', 'weights']][i]);
      for (const table of tables) {
        const { header, body, notes } = resultMatrix(table, locale);
        assert.doesNotMatch([header, ...body, notes].flat().join('|'), /\bps[A-Z]|NaN|undefined|\{\w+\}/, `${locale}: ${table.id}`);
      }
      assert.deepEqual(analysisFigures(record, locale).map(({ id }) => id), i === 2 ? ['balance'] : ['balance', 'propensity']);
    });
  }
  const [people, balance] = analysisTables(records[0], 'en').map((table) => resultMatrix(table, 'en'));
  assert.deepEqual(people.body[0].slice(0, 4), ['treated (treated)', '69', '64', '5']);
  assert.match(balance.body[0].join('|'), /^age\|\* 0\.379\|/);
  assert.match(format(records[0].result, 'en', { api }), /sex: male/);
});
