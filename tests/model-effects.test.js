// The effects of an interaction and the tests of a curve (src/analyses/model-effects.js) against comparisons of models.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as rs from '@numero-uno-jpn/rstats';
import * as emm from '@numero-uno-jpn/rstats/emmeans';
import { modelEffects } from '../src/analyses/model-effects.js';
import { effectFigures, effectTables } from '../src/analyses/model-effects-output.js';
import { robustVariance } from '../src/analyses/robust-errors.js';
import { createTranslator } from '../src/i18n/messages.js';
import { resultTableText } from '../src/i18n/result-tables.js';

let seed = 7;
const u = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const data = { Score: [], Treatment: [], Site: [], Age: [], Dose: [] };
for (let i = 0; i < 96; i += 1) {
  data.Treatment.push('CT'[i % 2]); data.Site.push((i % 3) + 1); data.Age.push(30 + 40 * u()); data.Dose.push(10 * u());
  data.Score.push((i % 2) * (i % 3) + Math.sin(data.Age[i] / 8) + 0.02 * data.Age[i] * (i % 2) + u());
}
data.Score[5] = null;
const effectsOf = (formula, more = {}) => { const fit = rs.lm(formula, data); return { fit, ...modelEffects({ emm, quantile: (values, p) => rs.quantile(values, p), fit, formula, data, level: 0.95, ...more }) }; };
const near = (a, b, message) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${message}: ${a} ≠ ${b}`);
/** F and p of the comparison of two models. */
function compared(smaller, larger) {
  const { table } = rs.anova(rs.lm(smaller, data), rs.lm(larger, data));
  return { f: table[1][4], p: table[1][5], df1: table[1][2], df2: table[1][0] };
}
const same = (found, expected, message) => { near(found.statistic, expected.f, message); near(found.p, expected.p, message); near(found.df1, expected.df1, message); near(found.df2, expected.df2, message); };

test('the test of an interaction is the comparison with the model without it', () => {
  const main = 'Score ~ factor(Treatment) + factor(Site) + Age';
  for (const [without, product] of [
    [main, 'factor(Treatment):factor(Site)'], [main, 'factor(Treatment):Age'], [main, 'Age:factor(Site)'], [`${main} + Dose`, 'Age:Dose'],
    ['Score ~ factor(Treatment) + Age + I(Age^2)', 'factor(Treatment):Age + factor(Treatment):I(Age^2)'], ['Score ~ factor(Site) + ns(Age, 3)', 'ns(Age, 3):factor(Site)'],
  ]) {
    const formula = `${without} + ${product}`;
    const { products, curves } = effectsOf(formula);
    assert.equal(products.length, 1, formula);
    assert.ok(!products[0].failed, formula);
    assert.deepEqual(curves, []);
    same(products[0].test, compared(without, formula), formula);
  }
});

test('the effects are the differences and slopes within each group', () => {
  const { fit, products: [item] } = effectsOf('Score ~ factor(Treatment) + factor(Site) + factor(Treatment):factor(Site)');
  const at = (name) => fit.coefficients[fit.coefNames.indexOf(name)];
  assert.deepEqual(item.rows.map(({ contrast, at: place }) => [contrast, String(place)]), [['T - C', '1'], ['T - C', '2'], ['T - C', '3']]);
  near(item.rows[0].estimate, at('factor(Treatment)T'), 'reference');
  near(item.rows[2].estimate, at('factor(Treatment)T') + at('factor(Treatment)T:factor(Site)3'), 'other');
  const slopes = effectsOf('Score ~ Age + factor(Treatment) + Age:factor(Treatment)');
  near(slopes.products[0].rows[0].estimate, slopes.fit.coefficients[1], 'slope');
  // Each line ends where the rows of its group end.
  for (const group of ['C', 'T']) {
    const ages = data.Age.filter((_, i) => data.Treatment[i] === group && i !== 5);
    const line = slopes.products[0].lines.filter(({ name }) => name === group);
    assert.ok(line.length > 20 && line.every(({ x }) => x >= Math.min(...ages) && x <= Math.max(...ages)));
  }
  // A number that changes the effect: at its quartiles.
  const quartiles = effectsOf('Score ~ factor(Treatment) + Age + factor(Treatment):Age').products[0];
  assert.equal(quartiles.rows.length, 3);
  assert.ok(quartiles.quartiles);
  near(quartiles.rows[1].at, rs.quantile(data.Age.filter((_, i) => i !== 5), 0.5), 'median of the rows used');
});

test('the tests of a curve are comparisons with no effect and with a straight line', () => {
  for (const [curve, straight] of [['Age + I(Age^2)', 'Age'], ['Age + I(Age^2) + I(Age^3)', 'Age'], ['ns(Age, 3)', 'Age'], ['log(Age)', null]]) {
    const { curves: [item], products } = effectsOf(`Score ~ factor(Treatment) + ${curve}`);
    assert.deepEqual(products, []);
    same(item.any, compared('Score ~ factor(Treatment)', `Score ~ factor(Treatment) + ${curve}`), curve);
    if (straight) same(item.bend, compared(`Score ~ factor(Treatment) + ${straight}`, `Score ~ factor(Treatment) + ${curve}`), curve); else assert.equal(item.bend, null);
  }
  const plain = rs.lm('Score ~ Age + factor(Treatment)', data);
  assert.equal(modelEffects({ emm, quantile: rs.quantile, fit: plain, formula: 'Score ~ Age + factor(Treatment)', data, level: 0.95 }), null);
});

test('robust standard errors apply to the effects as to the coefficients', () => {
  const formula = 'Score ~ factor(Treatment) + factor(Site) + factor(Treatment):factor(Site)';
  const fit = rs.lm(formula, data);
  const clusters = data.Score.map((_, i) => i % 12);
  for (const kind of ['HC3', 'cluster']) {
    const robust = robustVariance({ rs, fit, kind, clusters });
    const { products: [item] } = effectsOf(formula, { robust });
    const limits = rs.coefci(fit, { ...robust, level: 0.95 });
    const index = limits.names.indexOf('factor(Treatment)T');
    near(item.rows[0].lower, limits.lower[index], kind);
    near(item.rows[0].upper, limits.upper[index], kind);
  }
});

test('tables and figures: the question, the test in a row of its own, no p value for each group', () => {
  const variables = ['Score', 'Treatment', 'Site', 'Age', 'Dose'].map((name) => ({ id: name, name, type: 'number' }));
  for (const formula of ['Score ~ factor(Treatment) + factor(Site) + factor(Treatment):factor(Site)', 'Score ~ Age + factor(Treatment) + Age:factor(Treatment)', 'Score ~ factor(Treatment) + ns(Age, 3)']) {
    const { fit, ...effects } = effectsOf(formula);
    const record = { tableLocale: 'ja', inputSnapshot: { dataset: { variables, rows: [] } }, result: { formula, values: fit, effects } };
    const W = resultTableText('ja');
    const tables = effectTables(record, { T: W, t: createTranslator('ja') });
    const figures = effectFigures(record, { W, locale: 'ja' });
    assert.equal(tables.length, 1);
    assert.ok(figures.length >= 1);
    assert.doesNotMatch(JSON.stringify([tables, figures.map(({ label, payload }) => [label, payload.xLabel, payload.yLabel])]), /_x[0-9a-f]+_|\{\w+\}|undefined/);
    if (effects.products.length) {
      assert.match(tables[0].title, /の効果は、.+ によって違うか/);
      assert.ok(tables[0].rows.slice(0, -1).every(({ p }) => p === ''));
      assert.ok(Number.isFinite(tables[0].rows.at(-1).p));
    }
  }
});
