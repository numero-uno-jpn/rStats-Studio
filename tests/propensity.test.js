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
  psTreatmentVariable: 'treatment', psTreatedValue: 'treated', psCovariates: ['age', 'sex', 'bmi', 'diabetes', 'systolic'], psMethod: 'match', psMatchEstimand: 'ATT', psMatchRatio: 1, psCaliper: 0.2,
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
      assert.deepEqual(analysisFigures(record, locale).map(({ id }) => id), i === 2 ? ['balance'] : ['balance', 'propensity']);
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

// Expected: R 4.5.2. Weights: WeightIt::weightit, then survey::svyglm (svydesign(~1, weights = ~w)) and survival::coxph(robust = TRUE).
// Pairs: those of the design, with lm / glm(quasibinomial) and sandwich::vcovCL + lmtest::coeftest / coefci, coxph(cluster), clogit, mantelhaen.test.
test('the outcome: estimate, interval and p are those of R, for weights and for two partners each', async () => {
  const near = (line, expected) => [line.estimate, line.lower, line.upper, line.p].forEach((value, i) => assert.ok(Math.abs(value / expected[i] - 1) < 1e-8, `${value} ≠ ${expected[i]}`));
  const R = {
    ate: { binary: [0.675308753850, 0.373290066827, 1.221682422207, 0.19328900329524], continuous: [-3.371509178906, -5.375717946853, -1.367300410958, 0.00106336337788], survival: [0.588818105271, 0.395636446482, 0.876326648310, 0.00903566925851] },
    pairs: { binary: [0.866666666712, 0.460286349052, 1.631834428147, 0.65760617616711], continuous: [-3.491071428571, -5.870651039326, -1.111491817817, 0.00428133167736], survival: [0.546484164030, 0.355550028621, 0.839951954706, 0.00586501273041] },
  };
  for (const [type, options] of Object.entries(OUTCOMES)) {
    near((await execute({ psMethod: 'weight', ...options })).result.outcome.effects[1], R.ate[type]);
    const { outcome } = (await execute({ psMatchRatio: 2, ...options })).result;
    near(outcome.effects[1], R.pairs[type]);
    if (type !== 'binary') { assert.equal(outcome.within, null); continue; }
    near(outcome.within.rows[0], [0.864086801051, 0.451741395204, 1.652817314679, 0.65887913850630]);
    near(outcome.within.rows[1], [0.862068965517, 0.448290940496, 1.657769172149, 0.78248753161040]);
  }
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
