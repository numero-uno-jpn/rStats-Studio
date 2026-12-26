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
const data = { v1: [], v2: [], v3: [], v4: [], v5: [] };
for (let i = 0; i < 96; i += 1) {
  data.v2.push('CT'[i % 2]); data.v3.push((i % 3) + 1); data.v4.push(30 + 40 * u()); data.v5.push(10 * u());
  data.v1.push((i % 2) * (i % 3) + Math.sin(data.v4[i] / 8) + 0.02 * data.v4[i] * (i % 2) + u());
}
data.v1[5] = null;
const effectsOf = (formula, more = {}) => { const fit = rs.lm(formula, data); return { fit, ...modelEffects({ emm, quantile: (values, p) => rs.quantile(values, p), fit, formula, data, level: 0.95, ...more }) }; };
const near = (a, b, message) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${message}: ${a} ≠ ${b}`);
/** F and p of the comparison of two models. */
function compared(smaller, larger) {
  const { table } = rs.anova(rs.lm(smaller, data), rs.lm(larger, data));
  return { f: table[1][4], p: table[1][5], df1: table[1][2], df2: table[1][0] };
}
const same = (found, expected, message) => { near(found.statistic, expected.f, message); near(found.p, expected.p, message); near(found.df1, expected.df1, message); near(found.df2, expected.df2, message); };

test('the test of an interaction is the comparison with the model without it', () => {
  const main = 'v1 ~ factor(v2) + factor(v3) + v4';
  for (const [without, product] of [
    [main, 'factor(v2):factor(v3)'], [main, 'factor(v2):v4'], [main, 'v4:factor(v3)'], [`${main} + v5`, 'v4:v5'],
    ['v1 ~ factor(v2) + v4 + I(v4^2)', 'factor(v2):v4 + factor(v2):I(v4^2)'], ['v1 ~ factor(v3) + ns(v4, 3)', 'ns(v4, 3):factor(v3)'],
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
  const { fit, products: [item] } = effectsOf('v1 ~ factor(v2) + factor(v3) + factor(v2):factor(v3)');
  const at = (name) => fit.coefficients[fit.coefNames.indexOf(name)];
  assert.deepEqual(item.rows.map(({ contrast, at: place }) => [contrast, String(place)]), [['T - C', '1'], ['T - C', '2'], ['T - C', '3']]);
  near(item.rows[0].estimate, at('factor(v2)T'), 'reference');
  near(item.rows[2].estimate, at('factor(v2)T') + at('factor(v2)T:factor(v3)3'), 'other');
  const slopes = effectsOf('v1 ~ v4 + factor(v2) + v4:factor(v2)');
  near(slopes.products[0].rows[0].estimate, slopes.fit.coefficients[1], 'slope');
  // Each line ends where the rows of its group end.
  for (const group of ['C', 'T']) {
    const ages = data.v4.filter((_, i) => data.v2[i] === group && i !== 5);
    const line = slopes.products[0].lines.filter(({ name }) => name === group);
    assert.ok(line.length > 20 && line.every(({ x }) => x >= Math.min(...ages) && x <= Math.max(...ages)));
  }
  // A number that changes the effect: at its quartiles.
  const quartiles = effectsOf('v1 ~ factor(v2) + v4 + factor(v2):v4').products[0];
  assert.equal(quartiles.rows.length, 3);
  assert.ok(quartiles.quartiles);
  near(quartiles.rows[1].at, rs.quantile(data.v4.filter((_, i) => i !== 5), 0.5), 'median of the rows used');
});

test('the tests of a curve are comparisons with no effect and with a straight line', () => {
  for (const [curve, straight] of [['v4 + I(v4^2)', 'v4'], ['v4 + I(v4^2) + I(v4^3)', 'v4'], ['ns(v4, 3)', 'v4'], ['log(v4)', null]]) {
    const { curves: [item], products } = effectsOf(`v1 ~ factor(v2) + ${curve}`);
    assert.deepEqual(products, []);
    same(item.any, compared('v1 ~ factor(v2)', `v1 ~ factor(v2) + ${curve}`), curve);
    if (straight) same(item.bend, compared(`v1 ~ factor(v2) + ${straight}`, `v1 ~ factor(v2) + ${curve}`), curve); else assert.equal(item.bend, null);
  }
  const plain = rs.lm('v1 ~ v4 + factor(v2)', data);
  assert.equal(modelEffects({ emm, quantile: rs.quantile, fit: plain, formula: 'v1 ~ v4 + factor(v2)', data, level: 0.95 }), null);
});

test('robust standard errors apply to the effects as to the coefficients', () => {
  const formula = 'v1 ~ factor(v2) + factor(v3) + factor(v2):factor(v3)';
  const fit = rs.lm(formula, data);
  const clusters = data.v1.map((_, i) => i % 12);
  for (const kind of ['HC3', 'cluster']) {
    const robust = robustVariance({ rs, fit, kind, clusters });
    const { products: [item] } = effectsOf(formula, { robust });
    const limits = rs.coefci(fit, { ...robust, level: 0.95 });
    const index = limits.names.indexOf('factor(v2)T');
    near(item.rows[0].lower, limits.lower[index], kind);
    near(item.rows[0].upper, limits.upper[index], kind);
  }
});

test('tables and figures: the question, the test in a row of its own, no p value for each group', () => {
  const variables = ['Score', 'Treatment', 'Site', 'Age', 'Dose'].map((name) => ({ id: name, name, type: 'number' }));
  for (const formula of ['v1 ~ factor(v2) + factor(v3) + factor(v2):factor(v3)', 'v1 ~ v4 + factor(v2) + v4:factor(v2)', 'v1 ~ factor(v2) + ns(v4, 3)']) {
    const { fit, ...effects } = effectsOf(formula);
    const record = { tableLocale: 'ja', inputSnapshot: { dataset: { variables, rows: [] } }, result: { formula, values: fit, effects } };
    const W = resultTableText('ja');
    const tables = effectTables(record, { T: W, t: createTranslator('ja') });
    const figures = effectFigures(record, { W, locale: 'ja' });
    assert.equal(tables.length, 1);
    assert.ok(figures.length >= 1);
    assert.doesNotMatch(JSON.stringify([tables, figures.map(({ label, payload }) => [label, payload.xLabel, payload.yLabel])]), /\bv\d\b|\{\w+\}|undefined/);
    if (effects.products.length) {
      assert.match(tables[0].title, /の効果は、.+ によって違うか/);
      assert.ok(tables[0].rows.slice(0, -1).every(({ p }) => p === ''));
      assert.ok(Number.isFinite(tables[0].rows.at(-1).p));
    }
  }
});
