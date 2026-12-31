// The propensity score analysis against rStats.js called directly, and the cases in which there is no answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { propensityDesign } from '../src/analyses/propensity/design.js';
import { format } from '../src/analyses/propensity/format.js';
import { compareOutcome } from '../src/analyses/propensity/outcome.js';
import { matchedSets } from '../src/analyses/propensity/sets.js';
import { run } from '../src/analyses/propensity/run.js';
import { analysisFigures, analysisTables } from '../src/analyses/registry.js';
import dataset from '../src/data/preset-datasets/treated-older-patients.js';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_LOCALES } from '../src/i18n/result-tables.js';
import { resultMatrix } from '../src/services/result-table.js';
import { loadRStats, loadRStatsArea, loadRStatsPlot } from '../src/services/rstats.js';

const api = await loadRStats();
const causal = await loadRStatsArea('causal');
const expected = JSON.parse(readFileSync(new URL('./fixtures/propensity.json', import.meta.url), 'utf8'));
const names = dataset.variables.map(({ name }) => name);
// The outcomes are made here: they follow the treatment, the age and the place of the row, without random numbers.
const spread = (i, k) => ((i * k) % 97) / 97;
const rows = dataset.rows.map((row, i) => {
  const cells = Array.isArray(row) ? Object.fromEntries(names.map((name, j) => [name, row[j]])) : { ...row };
  const treated = cells.treatment === 'treated';
  const pressure = Math.round(100 + 0.4 * cells.age - (treated ? 5 : 0) + 20 * spread(i, 37));
  const months = Math.round(10 * (2 + 30 * spread(i, 53) + (treated ? 6 : 0))) / 10;
  return { ...cells, pressure, relapse: spread(i, 41) + cells.age / 200 - (treated ? 0.15 : 0) > 0.75 ? 'yes' : 'no', months, died: spread(i, 29) + cells.age / 300 > 0.6 ? 1 : 0 };
});
names.push('pressure', 'relapse', 'months', 'died');
const variables = names.map((name) => (typeof rows[0][name] === 'number' ? { id: name, name, type: 'number', role: 'continuous' } : { id: name, name, type: 'text', role: 'nominal' }));
const DEFAULTS = {
  psTreatmentVariable: 'treatment', psTreatedValue: 'treated', psCovariates: ['age', 'sex', 'bmi', 'diabetes', 'systolic'], psTerms: [], psMethod: 'match', psMatchEstimand: 'ATT', psMatchRatio: 1, psCaliper: 0.2,
  psWeightEstimand: 'ATE', psWeightMethod: 'glm', psWeightLink: 'logit', psStabilize: false, psTrim: '0', psTrimLower: false,
  psOutcomeType: 'none', psOutcomeVariable: '', psBinaryVariable: '', psBinaryEvent: '', psTimeVariable: '', psStatusVariable: '', psStatusEvent: '', psConfidence: 0.95,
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
      assert.deepEqual(analysisFigures(record, locale).map(({ id }) => id), [['balance', 'propensity'], ['balance', 'propensity', 'balancingWeights'], ['balance', 'balancingWeights']][i]);
    });
  }
  const [people, balance] = analysisTables(records[0], 'en').map((table) => resultMatrix(table, 'en'));
  assert.deepEqual(people.body[0].slice(0, 4), ['treated (treated)', '69', '64', '5']);
  assert.match(balance.body[0].join('|'), /^age\|\* 0\.379\|/);
  assert.match(format(records[0].result, 'en', { api }), /sex: male/);
});

const CONTINUOUS = { psOutcomeType: 'continuous', psOutcomeVariable: 'pressure' };
const BINARY = { psOutcomeType: 'binary', psBinaryVariable: 'relapse', psBinaryEvent: 'yes' };
const SURVIVAL = { psOutcomeType: 'survival', psTimeVariable: 'months', psStatusVariable: 'died', psStatusEvent: '1' };
const OUTCOMES = { continuous: CONTINUOUS, binary: BINARY, survival: SURVIVAL };

/** The comparison after weighting with the weights taken as fixed, as it is for weights with a limit; here without one. */
async function withFixedWeights(type) {
  const { design } = (await execute({ psMethod: 'weight' })).result;
  const named = (name) => variables.find((variable) => variable.name === name);
  const outcome = {
    continuous: { variable: named('pressure') }, binary: { variable: named('relapse'), event: 'yes' }, survival: { variable: named('died'), event: '1', time: named('months') },
  }[type];
  return compareOutcome({ rows, design: { ...design, trim: { share: 0 } }, outcome: { type, ...outcome }, confLevel: 0.95, core: api.core, multivariate: await loadRStatsArea('multivariate'), plot: await loadRStatsPlot() }).outcome;
}

// Expected: R 4.5.2. Weights: WeightIt::weightit, then survey::svyglm (svydesign(~1, weights = ~w)) and survival::coxph(robust = TRUE).
// Pairs: those of the design, with lm / glm(quasibinomial) and sandwich::vcovCL + lmtest::coeftest / coefci, coxph(cluster), clogit, mantelhaen.test.
test('the outcome: estimate, interval and p are those of R, for weights and for two partners each', async () => {
  const near = (line, expected) => [line.estimate, line.lower, line.upper, line.p].forEach((value, i) => assert.ok(Math.abs(value / expected[i] - 1) < 1e-8, `${value} ≠ ${expected[i]}`));
  const R = {
    ate: { binary: [0.675308753850, 0.373290066827, 1.221682422207, 0.19328900329524], continuous: [-3.371509178906, -5.375717946853, -1.367300410958, 0.00106336337788], survival: [0.588818105271, 0.395636446482, 0.876326648310, 0.00903566925851] },
    pairs: { binary: [0.866666666712, 0.460286349052, 1.631834428147, 0.65760617616711], continuous: [-3.491071428571, -5.870651039326, -1.111491817817, 0.00428133167736], survival: [0.546484164030, 0.355550028621, 0.839951954706, 0.00586501273041] },
  };
  for (const [type, options] of Object.entries(OUTCOMES)) {
    // The weights taken as fixed, as they are where their estimation cannot be taken into account.
    const fixed = await withFixedWeights(type);
    assert.equal(fixed.errors, 'psErrorsTrimmed');
    near(fixed.effects[1], R.ate[type]);
    const { outcome } = (await execute({ psMatchRatio: 2, ...options })).result;
    near(outcome.effects[1], R.pairs[type]);
    if (type !== 'binary') { assert.equal(outcome.within, null); continue; }
    near(outcome.within.rows[0], [0.864086801051, 0.451741395204, 1.652817314679, 0.65887913850630]);
    near(outcome.within.rows[1], [0.862068965517, 0.448290940496, 1.657769172149, 0.78248753161040]);
  }
});

// Expected: R 4.5.2, WeightIt 2.1.0, lm_weightit / glm_weightit with vcov = "asympt" (docs/RSTATS_REQUEST_WEIGHTED_INFERENCE.ja.md):
// the coefficient (of a ratio its logarithm) and its standard error.
test('after weighting, the standard errors take into account that the weights were estimated, as those of R', async () => {
  const near = (value, expected) => assert.ok(Math.abs(value / expected - 1) < 1e-6, `${value} ≠ ${expected}`);
  const means = {
    glm: { ATE: [-3.3715092, 0.84918489], ATT: [-3.5170455, 0.84322064], ATC: [-3.3152445, 0.91971624], ATO: [-3.5187624, 0.8164265] },
    cbps: { ATE: [-3.5712484, 0.82284983], ATT: [-3.4041413, 0.84456524], ATC: [-3.7250608, 0.8742442], ATO: [-3.5187624, 0.8164265] },
    ipt: { ATE: [-3.6327965, 0.82536357], ATT: [-3.4041413, 0.84456524], ATC: [-3.7250608, 0.8742442] },
    ebal: { ATE: [-3.6539249, 0.82629392], ATT: [-3.4041413, 0.84456525], ATC: [-3.7250608, 0.8742442] },
  };
  for (const [by, estimands] of Object.entries(means)) for (const [estimand, [estimate, error]] of Object.entries(estimands)) {
    const { outcome } = (await execute({ psMethod: 'weight', psWeightMethod: by, psWeightEstimand: estimand, ...CONTINUOUS })).result;
    assert.equal(outcome.errors, 'psErrorsEstimated');
    near(outcome.effects[1].estimate, estimate);
    near(outcome.effects[1].stdError, error);
  }
  const line = (await execute({ psMethod: 'weight', ...CONTINUOUS })).result.outcome.effects[1];
  [[line.lower, -5.03588097], [line.upper, -1.70713739], [line.p, 7.17855877e-05]].forEach(([value, expected]) => near(value, expected));
  const ratios = { ATE: [-0.39258528, 0.2924517, -0.20493889, 0.15926126], ATT: [-0.31657681, 0.31436566, -0.15725328, 0.15940737], ATC: [-0.42507556, 0.30542247, -0.22634726, 0.1708815], ATO: [-0.34237657, 0.29468074, -0.17333805, 0.15380937] };
  for (const [estimand, [odds, oddsError, risk, riskError]] of Object.entries(ratios)) {
    const after = (await execute({ psMethod: 'weight', psWeightEstimand: estimand, ...BINARY })).result.outcome.effects[1];
    [[Math.log(after.estimate), odds], [after.stdError, oddsError], [Math.log(after.risks.ratio.estimate), risk], [after.risks.ratio.stdError, riskError]].forEach(([value, expected]) => near(value, expected));
  }
});

// WeightIt 2.2.0 for the ties of Breslow, which it always uses (2.1.0 has an error here); the app uses those of Efron, as
// before the adjustment.
test('after weighting, the hazard ratio has the variance of the estimated weights', async () => {
  const [time, status] = [rows.map((row) => row.months), rows.map((row) => row.died)];
  for (const [estimand, error] of [['ATE', 0.19650346], ['ATT', 0.20271047]]) {
    const { tr, fit } = directly({ estimand });
    assert.ok(Math.abs(causal.coxphWeightit(time, status, tr, { weightit: fit }).se[0] / error - 1) < 1e-6);
    const own = causal.coxphWeightit(time, status, tr, { weightit: fit, ties: 'efron' });
    const line = (await execute({ psMethod: 'weight', psWeightEstimand: estimand, ...SURVIVAL })).result.outcome.effects[1];
    close([Math.log(line.estimate), line.stdError, Math.log(line.lower), Math.log(line.upper), line.p], [own.coefficients[0], own.se[0], own.lower[0], own.upper[0], own.pValue[0]]);
  }
});

test('where the uncertainty of the weights cannot be included, the estimate stays and the note says why', async () => {
  const notes = async (options) => {
    const record = await execute({ psMethod: 'weight', ...options });
    return { outcome: record.result.outcome, notes: analysisTables(record, 'en').find(({ id }) => id === 'outcome').notes.join('\n') };
  };
  for (const outcome of Object.values(OUTCOMES)) {
    const estimated = await notes(outcome);
    assert.match(estimated.notes, /include the uncertainty of the estimated weights/);
    assert.doesNotMatch(estimated.notes, /do not include/);
    for (const [options, reason] of [[{ psTrim: '0.05' }, /only when no upper limit is set on the weights/], [{ psWeightLink: 'probit' }, /only with the logit link/]]) {
      const fixed = await notes({ ...options, ...outcome });
      assert.match(fixed.notes, /do not include the uncertainty/);
      assert.match(fixed.notes, reason);
      assert.ok(Number.isFinite(fixed.outcome.effects[1].stdError));
    }
  }
  // Somebody without an outcome keeps their part in the estimation of the weights.
  const gaps = rows.map((row, i) => (i % 6 === 0 ? { ...row, pressure: null } : row));
  const line = (await execute({ psMethod: 'weight', ...CONTINUOUS }, gaps)).result.outcome.effects[1];
  const { tr, fit } = directly({ estimand: 'ATE' });
  const own = causal.lmWeightit(tr, gaps.map((row) => row.pressure), { weightit: fit });
  close([line.estimate, line.stdError], [own.coefficients[1], own.se[1]]);
  // A record made before says nothing about the kind of its errors.
  const old = saved(await execute({ psMethod: 'weight', ...CONTINUOUS }));
  delete old.result.outcome.errors;
  assert.match(analysisTables(old, 'en').find(({ id }) => id === 'outcome').notes.join(), /do not include the uncertainty/);
});

test('one partner each: the difference is the mean of the differences of the pairs, the odds ratio that of the unlike pairs', async () => {
  const { design, outcome } = (await execute(CONTINUOUS)).result;
  const pairs = design.pairs.treated.map((at, i) => [rows[at], rows[design.pairs.control[i]]]);
  close([outcome.effects[1].estimate], [pairs.reduce((sum, [a, b]) => sum + a.pressure - b.pressure, 0) / pairs.length]);
  const { within } = (await execute(BINARY)).result.outcome;
  const unlike = (first, second) => pairs.filter(([a, b]) => a.relapse === first && b.relapse === second).length;
  const ratio = unlike('yes', 'no') / unlike('no', 'yes');
  within.rows.forEach((row) => assert.ok(Math.abs(row.estimate - ratio) < 1e-6));
});

test('the outcome changes neither the pairs nor the weights, also where it is missing', async () => {
  for (const design of [{}, { psMethod: 'weight' }]) {
    const alone = (await execute(design)).result.design;
    for (const options of Object.values(OUTCOMES)) assert.deepEqual((await execute({ ...design, ...options })).result.design, alone);
    const gaps = rows.map((row, i) => (i % 6 === 0 ? { ...row, relapse: null, pressure: null } : row));
    const { design: same, outcome } = (await execute({ ...design, ...BINARY }, gaps)).result;
    assert.deepEqual(same, alone);
    assert.equal(outcome.missing, 40);
    const used = alone.weights.filter((weight, i) => weight > 0 && i % 6);
    assert.equal(outcome.effects[1].groups[0].n + outcome.effects[1].groups[1].n, used.length);
    if (alone.pairs) {
      const broken = alone.pairs.treated.filter((at, i) => at % 6 === 0 || alone.pairs.control[i] % 6 === 0).length;
      assert.equal(outcome.broken, broken);
      assert.equal(outcome.within.sets, alone.pairs.treated.length - broken);
    }
  }
});

test('the other value as treated turns the difference round, and the ratio upside down', async () => {
  const swapped = { psMethod: 'weight', psTreatedValue: 'control', psWeightEstimand: 'ATC' };
  const after = async (options) => (await execute(options)).result.outcome.effects[1].estimate;
  assert.ok(Math.abs(await after({ psMethod: 'weight', psWeightEstimand: 'ATT', ...CONTINUOUS }) + await after({ ...swapped, ...CONTINUOUS })) < 1e-6);
  assert.ok(Math.abs(await after({ psMethod: 'weight', psWeightEstimand: 'ATT', ...BINARY }) * await after({ ...swapped, ...BINARY }) - 1) < 1e-6);
});

test('an outcome that cannot be compared is explained', async () => {
  const same = (change) => rows.map((row, i) => ({ ...row, ...change(row, i) }));
  await assert.rejects(execute({ ...CONTINUOUS, psOutcomeVariable: 'age' }), /“age” is already the treatment or a covariate/);
  await assert.rejects(execute({ ...BINARY, psBinaryEvent: '' }), /Choose the value of “relapse”/);
  await assert.rejects(execute(BINARY, same((_, i) => ({ relapse: ['yes', 'no', 'maybe'][i % 3] }))), /more than two values/);
  await assert.rejects(execute(SURVIVAL, same((_, i) => (i === 5 ? { months: -1 } : {}))), /times below 0/);
  await assert.rejects(execute(CONTINUOUS, same((row) => ({ pressure: row.treatment === 'treated' ? null : row.pressure }))), /Fewer than two people in “treated”/);
  await assert.rejects(execute(CONTINUOUS, same(() => ({ pressure: 7 }))), /same value for everybody compared/);
  await assert.rejects(execute({ ...CONTINUOUS, psConfidence: 1 }), /between 0 and 1/);
  // Nobody of the treated has the event: no ratio, but the numbers of people stay.
  for (const [options, change] of [[BINARY, (row) => (row.treatment === 'treated' ? { relapse: 'no' } : {})], [SURVIVAL, (row) => (row.treatment === 'treated' ? { died: 0 } : {})]]) {
    const record = await execute(options, same(change));
    const table = resultMatrix(analysisTables(record, 'en').find(({ id }) => id === 'outcome'), 'en');
    assert.ok(table.notes.some((note) => note.startsWith('No ratio can be given')));
    assert.doesNotMatch(table.body.flat().join('|'), /NaN|∞|e\d/);
  }
});

test('the tables of the outcome in every language, and the detailed output', async () => {
  const records = [];
  for (const design of [{}, { psMethod: 'weight' }]) for (const options of Object.values(OUTCOMES)) records.push(saved(await execute({ ...design, ...options })));
  for (const record of records) {
    for (const locale of RESULT_TABLE_LOCALES) {
      const tables = analysisTables(record, locale).filter(({ id }) => ['outcome', 'within'].includes(id));
      assert.equal(tables.length, record.options.psMethod === 'match' && record.options.psOutcomeType === 'binary' ? 2 : 1);
      for (const table of tables) {
        const { header, body, notes } = resultMatrix(table, locale);
        assert.doesNotMatch([header, ...body, notes, table.title].flat().join('|'), /\bps[A-Z]|NaN|undefined|\{\w+\}/, `${locale}: ${table.id}`);
      }
    }
    assert.ok(format(record.result, 'ja', { api }).length > 200);
  }
});

// R's Match() draws lots among partners whose squared distances differ by less than 1e-5; with that width at 1e-14 only equal
// distances are ties. Nobody shares a score here, so the pairs are then those of the nearest free partner in the order of the rows.
test('the pairs are those of R, for both groups, one and two partners, with and without a caliper', async () => {
  for (const { estimand, ratio, caliper, treated, control } of expected.pairs) {
    const { pairs } = (await execute({ psMatchEstimand: estimand, psMatchRatio: ratio, psCaliper: caliper || '' })).result.design;
    const listed = (one, other) => one.map((at, i) => `${at}-${other[i]}`).sort();
    assert.deepEqual(listed(pairs.treated, pairs.control), listed(treated, control), `${estimand} 1:${ratio} ${caliper}`);
  }
});

test('the weights are those of R, for every way of finding them', async () => {
  for (const { by, estimand, link, stabilize, trim, lower, weights } of expected.weights) {
    const { design } = (await execute({ psMethod: 'weight', psWeightMethod: by, psWeightEstimand: estimand, psWeightLink: link, psStabilize: stabilize, psTrim: String(trim), psTrimLower: lower })).result;
    const apart = Math.max(...design.weights.map((weight, i) => Math.abs(weight / weights[i] - 1)));
    assert.ok(apart < 1e-8, `${by} ${estimand} ${trim}: ${apart}`);
  }
});

test('a yes/no outcome: the risk difference and the risk ratio are those of R', async () => {
  const near = (line, numbers) => [line.estimate, line.lower, line.upper, line.p].forEach((value, i) => assert.ok(Math.abs(value / numbers[i] - 1) < 1e-7, `${value} ≠ ${numbers[i]}`));
  const [before, weighted] = (await withFixedWeights('binary')).effects;
  const [, paired] = (await execute({ psMatchRatio: 2, ...BINARY })).result.outcome.effects;
  for (const [line, name] of [[before, 'before'], [weighted, 'weights'], [paired, 'pairs']]) for (const measure of ['difference', 'ratio']) near(line.risks[measure], expected.risks[name][measure]);
  // The same shares as in the columns of the groups.
  const [control, treated] = weighted.groups.map(({ mean }) => mean);
  close([weighted.risks.difference.estimate], [treated - control]);
  assert.ok(Math.abs(weighted.risks.ratio.estimate - treated / control) < 1e-7);
});

test('a group without an event has a risk difference and no ratio; one with nothing else has both risks and no odds ratio', async () => {
  const all = (value) => rows.map((row) => (row.treatment === 'treated' ? { ...row, relapse: value } : row));
  for (const design of [{}, { psMethod: 'weight' }]) {
    const [none, every] = [(await execute({ ...design, ...BINARY }, all('no'))).result.outcome.effects[1], (await execute({ ...design, ...BINARY }, all('yes'))).result.outcome.effects[1]];
    assert.ok(none.none && none.risks.ratio.none && none.risks.difference.estimate < 0 && none.risks.difference.p < 0.05);
    assert.ok(every.none && every.risks.ratio.estimate > 1 && every.risks.difference.estimate > 0);
  }
});

test('a record of the odds ratio alone keeps its table', async () => {
  const record = saved(await execute({ psMethod: 'weight', ...BINARY }));
  record.result.outcome.effects.forEach((line) => { delete line.risks; });
  const { header, body } = resultMatrix(analysisTables(record, 'en').find(({ id }) => id === 'outcome'), 'en');
  assert.equal(body.length, 2);
  assert.match(JSON.stringify(header), /Odds ratio/);
});

const TERMS = [['age', 'age'], ['age', 'sex'], ['diabetes', 'sex'], ['bmi', 'systolic']];
test('added squares and products: the weights and the pairs are those of R with the same formula', async () => {
  for (const [by, weights] of Object.entries(expected.added.weights)) {
    const { design } = (await execute({ psMethod: 'weight', psWeightMethod: by, psTerms: TERMS })).result;
    const apart = Math.max(...design.weights.map((weight, i) => Math.abs(weight / weights[i] - 1)));
    assert.ok(apart < 1e-7, `${by}: ${apart}`);
    assert.deepEqual(design.terms.map(({ name }) => name).slice(5), ['age²', 'age × sex: male', 'sex: male × diabetes: yes', 'bmi × systolic']);
  }
  const { pairs } = (await execute({ psTerms: TERMS })).result.design;
  const listed = ({ treated, control }) => treated.map((at, i) => `${at}-${control[i]}`).sort();
  assert.deepEqual(listed(pairs), listed(expected.added.pairs));
});

test('a term of a column that is no covariate, a square of a category and a product that is always 0 are left out', async () => {
  const { design } = (await execute({ psTerms: [['age', 'pressure'], ['sex', 'sex']] })).result;
  assert.equal(design.terms.length, 5);
  const apart = rows.map((row) => (row.sex === 'male' ? { ...row, diabetes: 'no' } : row));
  assert.equal((await execute({ psTerms: [['diabetes', 'sex']] }, apart)).result.design.terms.length, 5);
});

test('the survival curves before and after are those of R, with their limits', async () => {
  const near = (value, other) => assert.ok(value === other || Math.abs(value / other - 1) < 1e-7, `${value} ≠ ${other}`);
  const at = (curve, level, time) => curve.steps.filter(({ group, x }) => group === level && x <= time).at(-1);
  const check = (curve, answers) => answers.forEach((answer, group) => {
    near(curve.medians[group][0], answer.median[0]);
    expected.curves.at.forEach((time, i) => {
      const step = at(curve, ['control', 'treated'][group], time);
      near(step.y, answer.surv[i]);
      near(step.ymin, answer.lower[i]);
      near(step.ymax, answer.upper[i]);
    });
    [1, 2].forEach((k) => near(curve.medians[group][k], answer.median[k]));
  });
  const weighted = (await execute({ psMethod: 'weight', ...SURVIVAL })).result.outcome.curves;
  const matched = (await execute({ psMatchRatio: 2, ...SURVIVAL })).result.outcome.curves;
  check(weighted.before, expected.curves.before);
  check(weighted.after, expected.curves.weighted);
  check(matched.after, expected.curves.matched); // survfit(cluster = set)
});

test('the pairs change the limits of a curve only where several of a set are in it', async () => {
  const limits = async (options, clustered) => {
    const { design, outcome } = (await execute({ ...options, ...SURVIVAL })).result;
    const people = [...rows.keys()].filter((i) => design.weights[i] > 0);
    const of = (values) => people.map((i) => values[i]);
    const sets = matchedSets(design);
    const fit = api.core.survfit(of(rows.map(({ months }) => months)), of(rows.map(({ died }) => died)), {
      group: of(design.treat), weights: of(design.weights), robust: true, ...(clustered ? { cluster: of(sets).map(String) } : {}),
    });
    return [outcome.curves.after.medians.flat(), fit.median.flat()];
  };
  for (const clustered of [true, false]) assert.deepEqual(...(await limits({}, clustered)));
  assert.deepEqual(...(await limits({ psMatchRatio: 3 }, true)));
});

test('a matched record made before its curves had limits says so', async () => {
  const now = saved(await execute({ psMatchRatio: 2, ...SURVIVAL }));
  const old = saved(now);
  const { after } = old.result.outcome.curves;
  Object.assign(after, { bounded: false, steps: after.steps.map(({ ymin, ymax, ...step }) => step), medians: after.medians.map(([median]) => [median]) });
  const read = (record) => [analysisTables(record, 'en').find(({ id }) => id === 'survival').notes.join(' '), analysisFigures(record, 'en').at(-1)];
  const [[notes, figure], [oldNotes, oldFigure]] = [now, old].map(read);
  assert.match(notes, /dependence within matched sets/);
  assert.doesNotMatch(`${notes} ${figure.note}`, /No confidence bands|no confidence interval/);
  assert.equal(figure.payload.layers.band, true);
  assert.match(oldNotes, /no confidence interval/);
  assert.match(oldFigure.note, /No confidence bands/);
  assert.equal(oldFigure.payload.layers.band, false);
});

test('the medians and the curves of a saved record, in every language; one made before has neither', async () => {
  const records = [saved(await execute(SURVIVAL)), saved(await execute({ psMethod: 'weight', ...SURVIVAL }))];
  for (const record of records) for (const locale of RESULT_TABLE_LOCALES) {
    const { header, body, notes } = resultMatrix(analysisTables(record, locale).find(({ id }) => id === 'survival'), locale);
    assert.equal(body.length, 6);
    assert.doesNotMatch([header, ...body, notes].flat().join('|'), /\bps[A-Z]|NaN|undefined|\{\w+\}/);
    const figures = analysisFigures(record, locale);
    assert.deepEqual(figures.slice(-2).map(({ id }) => id), ['survival.before', 'survival.after']);
    assert.doesNotMatch(figures.map(({ label, note }) => `${label} ${note}`).join('|'), /survival[A-Z.]|undefined/);
  }
  delete records[0].result.outcome.curves;
  assert.ok(!analysisTables(records[0], 'en').some(({ id }) => id === 'survival'));
  assert.ok(!analysisFigures(records[0], 'en').some(({ id }) => id.startsWith('survival')));
});
