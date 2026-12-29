import test from 'node:test';
import assert from 'node:assert/strict';
import { regressionTexts } from '../src/i18n/test-wizard/regression.js';
import { regressionFlow } from '../src/services/test-wizard/regression.js';
import { loadRStatsArea } from '../src/services/rstats-areas.js';
import { explore, flowAreas, runOpened, variable } from './helpers/wizard-harness.js';

const rows = Array.from({ length: 150 }, (_, i) => {
  const age = 50 + Math.sin(i * 1.7) * 10;
  const dose = [10, 2, 3][(i * 7) % 3];
  const s = age / 20 - 2.5 + Math.sin(i * 2.9) * 1.5 + (dose === 2 ? 1 : 0);
  return {
    pid: 1 + Math.floor(i / 3), age, dose, sex: i % 2 ? 'm' : 'f', score: s, cured: s > 0.2 ? 'yes' : 'no', event: s > 0.2 ? 1 : 0, code: s > 0.2 ? 2 : 1,
    falls: Math.max(0, Math.round(3 + s * 2 + Math.sin(i * 5.1) * 2)), years: 1 + (i * 3) % 5, logyears: Math.log(1 + (i * 3) % 5),
    stage: s < -1 ? 'low' : s < 0.6 ? 'mid' : 'high', pain: s < -1 ? 0 : s < 0.6 ? 1 : 2, vas: Math.round(Math.min(20, Math.max(0, 10 + s * 3))), type: 'abc'[(i * 5 + (s > 0 ? 1 : 0)) % 3],
  };
});
const variables = [
  variable('pid', 'integer', 'id'), variable('age', 'number', 'continuous'), variable('dose', 'integer', 'nominal'), variable('sex', 'factor', 'nominal', ['f', 'm']), variable('score', 'number', 'continuous'),
  variable('cured', 'factor', 'nominal', ['yes', 'no']), variable('event', 'integer', 'nominal'), variable('code', 'integer', 'nominal'), variable('falls', 'integer', 'continuous'), variable('years', 'integer', 'continuous'),
  variable('logyears', 'number', 'continuous'), variable('stage', 'factor', 'ordinal', ['low', 'mid', 'high']), variable('pain', 'integer', 'ordinal'), variable('vas', 'integer', 'ordinal'), variable('type', 'factor', 'nominal'),
];
const dataset = { rows, variables };
const data = Object.fromEntries(variables.map(({ name }) => [name, rows.map((row) => row[name])]));
const last = (rs, answers, about = dataset) => regressionFlow.steps({ dataset: about, rs, answers }).at(-1);
const near = (a, b) => { assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${a} ${b}`); };

test('every way ends well, and every analysis it opens runs', async () => {
  const rs = await flowAreas(regressionFlow);
  const names = new Set();
  const outcomes = ['score', 'cured', 'event', 'code', 'falls', 'stage', 'pain', 'vas', 'type'];
  for (const outcome of outcomes) {
    for (const factors of [['age', 'sex'], ['age', 'dose', 'sex'], ['sex'], ['dose']]) {
      const { results, opened } = explore(regressionFlow, dataset, rs, { columns: { outcome: [outcome], person: ['pid'], length: ['logyears'] }, several: { factors: [factors] } });
      [...results.keys()].forEach((name) => names.add(name));
      for (const [name, analysis] of opened) {
        const run = await runOpened(analysis, dataset).catch((error) => { throw new Error(`${outcome} ~ ${factors}: ${name}: ${error.message}`); });
        assert.ok(run.values, name);
        // A number read as categories would give a coefficient for each of its values.
        assert.doesNotMatch(run.text, /age\d\d/, name);
      }
    }
  }
  assert.deepEqual([...names].sort(), ['gee', 'linear-mixed', 'linear-regression', 'logistic-mixed', 'logistic-regression', 'multinomial', 'ordinal-logistic', 'ordinal-mixed', 'quasi-poisson']);
});

test('linear and logistic regression give the values of rStats.js, for either value as the event', async () => {
  const rs = await flowAreas(regressionFlow);
  const base = { unit: 'one', factors: ['v-age', 'v-dose', 'v-sex'] };
  const linear = last(rs, { ...base, outcome: 'v-score', measure: 'amount' });
  const { values } = await runOpened(linear.open(linear.test), dataset);
  const expected = rs.tests.lm('score ~ age + factor(dose) + sex', data);
  expected.coefficients.forEach((value, i) => near(values.coefficients[i], value));
  const slopes = {};
  for (const [outcome, event] of [['v-event', '1'], ['v-event', '0'], ['v-cured', 'yes'], ['v-cured', 'no'], ['v-code', '2'], ['v-code', '1']]) {
    const step = last(rs, { ...base, outcome, event, complete: 'yes' });
    assert.equal(step.test, 'logistic-regression');
    const run = await runOpened(step.open(step.test), dataset);
    slopes[outcome + event] = (run.fit ?? run.values).coefficients[1];
  }
  const slope = rs.tests.glm('event ~ age + factor(dose) + sex', data, { family: 'binomial' }).coefficients[1];
  assert.ok(slope > 0);
  for (const name of ['v-event1', 'v-curedyes', 'v-code2']) near(slopes[name], slope);
  for (const name of ['v-event0', 'v-curedno', 'v-code1']) near(slopes[name], -slope);
});

test('counts: the lengths go in as a logarithm; Poisson is advised against', async () => {
  const rs = await flowAreas(regressionFlow);
  const answers = { outcome: 'v-falls', unit: 'one', factors: ['v-age', 'v-sex'], measure: 'count', exposure: 'different', length: 'v-years' };
  const step = last(rs, answers);
  assert.equal(step.test, 'quasi-poisson');
  assert.deepEqual(step.options, { sound: ['quasi-poisson'], discouraged: ['poisson'] });
  const run = await runOpened(step.open('quasi-poisson'), dataset);
  const expected = rs.tests.glm('falls ~ age + sex', data, { family: 'quasipoisson', offset: data.logyears });
  expected.coefficients.forEach((value, i) => near(run.fit.coefficients[i], value));
  assert.ok(run.confint, run.confintError);
  const same = last(rs, { ...answers, exposure: 'same' });
  const nb = await runOpened(same.open('negative-binomial'), dataset);
  const { glmNb } = await loadRStatsArea('regression');
  near(nb.values.theta, glmNb('falls ~ age + sex', data).theta);
  // A length of 0 has no logarithm.
  const zero = { rows: rows.map((row, i) => (i ? row : { ...row, years: 0 })), variables };
  assert.equal(last(rs, answers, zero).id, 'exposure');
});

test('ordered outcomes: the order of the numbers, not of their appearance; coded categories', async () => {
  const rs = await flowAreas(regressionFlow);
  const { polr } = await loadRStatsArea('regression');
  const step = last(rs, { outcome: 'v-pain', unit: 'one', factors: ['v-age', 'v-dose'] });
  assert.deepEqual(step.options.discouraged, ['linear-regression']);
  const run = await runOpened(step.open('ordinal-logistic'), dataset);
  const expected = polr('stage ~ age + dose', data, { levels: { stage: ['low', 'mid', 'high'], dose: [2, 3, 10] } });
  const [wanted, found] = [expected.coefficients, run.fit.coefficients].map((item) => Object.values(item));
  assert.equal(wanted.length, 3);
  wanted.forEach((value, i) => assert.ok(Math.abs(value - found[i]) < 1e-3, `${value} ${found[i]}`));
  // Coded categories are categories in the generated forms too: a coefficient for each but the first.
  assert.equal(last(rs, { outcome: 'v-type', unit: 'one', factors: ['v-age', 'v-dose'] }).test, 'multinomial');
  const many = last(rs, { outcome: 'v-score', unit: 'many', person: 'v-pid', factors: ['v-age', 'v-dose'], measure: 'amount' });
  assert.equal(many.test, 'linear-mixed');
  assert.match(JSON.stringify((await runOpened(many.open('linear-mixed'), dataset)).values), /"dose10"/);
  assert.equal((await runOpened(many.open('gee'), dataset)).values.coefficients.length, 4);
});

test('what the data show about the factors', async () => {
  const rs = await flowAreas(regressionFlow);
  const keys = (about, factors, outcome = 'v-cured') => regressionFlow.steps({ dataset: about, rs, answers: { outcome, unit: 'one', factors } }).find((step) => step.id === 'factors').items.at(-1).lines.map((line) => line.key);
  assert.deepEqual(keys(dataset, ['v-age', 'v-sex']), ['regressionSeeRows', 'regressionSeeTerms', 'regressionSeeSmaller']);
  const small = { rows: rows.slice(0, 24).map((row, i) => ({ ...row, age: i ? row.age : null, sex: row.cured === 'yes' ? 'm' : row.sex })), variables };
  assert.deepEqual(keys(small, ['v-age', 'v-sex', 'v-dose']), ['regressionSeeRows', 'regressionSeeMissing', 'regressionSeeTerms', 'regressionSeeSmaller', 'regressionSeeUnstable', 'regressionSeeSeparate']);
  assert.deepEqual(keys({ rows: rows.map((row) => ({ ...row, sex: 'f' })), variables: variables.map((item) => item) }, ['v-age'], 'v-score').slice(0, 1), ['regressionSeeRows']);
  assert.equal(regressionFlow.steps({ dataset, rs, answers: { outcome: 'v-cured', unit: 'one', factors: ['v-age'], event: 'yes', complete: 'no' } }).at(-1).go[0].purpose, 'survival');
});

test('odd data do not throw', async () => {
  const rs = await flowAreas(regressionFlow);
  const blank = rows.map((row) => Object.fromEntries(Object.keys(row).map((key) => [key, null])));
  const same = rows.map(() => ({ ...rows[0] }));
  const apart = rows.map((row, i) => ({ ...row, age: i % 2 ? row.age : null, score: i % 2 ? null : row.score }));
  for (const data of [[], blank, same, apart, rows.slice(0, 2), rows.slice(0, 5)]) {
    for (const { id } of variables) for (const unit of ['one', 'many']) {
      const steps = regressionFlow.steps({ dataset: { rows: data, variables }, rs, answers: { outcome: id, unit, person: 'v-pid', factors: ['v-age', 'v-sex', 'v-dose', 'v-gone'], measure: 'count', exposure: 'different', length: 'v-years', event: 'yes', complete: 'yes' } });
      assert.ok(steps.length);
      if (steps.at(-1).id === 'result') steps.at(-1).open(steps.at(-1).test);
    }
  }
  assert.equal(regressionFlow.steps({ dataset: { rows: [], variables: [] }, rs, answers: {} }).length, 1);
});

test('the words: 8 languages with the same params, translated', () => {
  for (const [key, list] of Object.entries(regressionTexts)) {
    assert.ok(key.startsWith('regression') || key.startsWith('testWizardTest.'), key);
    assert.equal(list.length, 8, key);
    const params = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of list) { assert.ok(text.trim(), key); assert.equal(params(text), params(list[0]), `${key}: ${text}`); }
    assert.notEqual(list[0], list[1], key);
    assert.doesNotMatch(list[1], /[（）：]/, key);
  }
});

test('a column without a repeated value is not offered for the people, also with empty cells', async () => {
  const rs = await flowAreas(regressionFlow);
  const about = { variables: [...variables, variable('visit', 'text', 'id')], rows: rows.map((row, i) => ({ ...row, visit: i % 10 ? 'w' + i : null })) };
  const steps = regressionFlow.steps({ dataset: about, rs, answers: { outcome: 'v-score', factors: ['v-age', 'v-sex'], unit: 'many' } });
  const offered = steps.flatMap((step) => step.items ?? []).find((item) => item.key === 'person').options.map((option) => option.value);
  assert.ok(offered.includes('v-pid'), String(offered));
  assert.ok(!offered.includes('v-visit'), String(offered));
});
