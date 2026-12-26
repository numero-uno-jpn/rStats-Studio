// The effects of an interaction and a curve in models whose effects are ratios (src/analyses/model-effects.js), against the coefficients.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as rs from '@numero-uno-jpn/rstats';
import * as emm from '@numero-uno-jpn/rstats/emmeans';
import * as regression from '@numero-uno-jpn/rstats/regression';
import * as tests from '@numero-uno-jpn/rstats/tests';
import { modelEffects } from '../src/analyses/model-effects.js';
import { effectFigures, effectTables } from '../src/analyses/model-effects-output.js';
import { robustVariance } from '../src/analyses/robust-errors.js';
import { createTranslator } from '../src/i18n/messages.js';
import { resultTableText } from '../src/i18n/result-tables.js';

let seed = 7;
const u = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const data = { Cured: [], Treatment: [], Site: [], Age: [], Grade: [], Months: [], Died: [] };
for (let i = 0; i < 160; i += 1) {
  const age = 30 + 40 * u();
  const z = 0.6 * (i % 2) + 0.03 * age - 1.6;
  data.Cured.push(u() < 1 / (1 + Math.exp(-z)) ? 1 : 0); data.Treatment.push('CT'[i % 2]); data.Site.push((i % 3) + 1); data.Age.push(age);
  data.Grade.push(z + u() < 0 ? 'low' : z + u() < 0.9 ? 'mid' : 'top');
  data.Months.push(-Math.log(u()) * Math.exp(1 - z) + 0.01); data.Died.push(u() < 0.8 ? 1 : 0);
}
const effectsOf = (fit, formula, rest) => modelEffects({ emm, quantile: rs.quantile, fit, formula, data, level: 0.95, ...rest });
const near = (a, b, message) => assert.ok(Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)), `${message}: ${a} ≠ ${b}`);
const right = 'factor(Treatment) + Age + factor(Treatment):Age';
const byName = (fit) => (name) => fit.coefficients[fit.coefNames.indexOf(name)];
const levels = { Grade: ['low', 'mid', 'top'] };
const FITS = {
  logistic: () => { const formula = `Cured ~ ${right}`; const fit = rs.glm(formula, data, { family: 'binomial' }); return { fit, formula, ratio: 'oddsRatio', line: 'probability', at: byName(fit) }; },
  cox: () => { const formula = `Surv(Months, Died) ~ ${right}`; const fit = tests.coxph(formula, data, {}); return { fit, formula, ratio: 'hazardRatio', line: 'against', at: byName(fit) }; },
  ordinal: () => { const formula = `Grade ~ ${right}`; const fit = regression.polr(formula, data, { levels }); return { fit, formula, ratio: 'oddsRatio', line: 'against', at: (name) => fit.coefficients[name] }; },
};

test('the effects are ratios, one for each condition, with a chi-square test', () => {
  for (const [kind, make] of Object.entries(FITS)) {
    const { fit, formula, at, ...rest } = make();
    const { products: [item] } = effectsOf(fit, formula, rest);
    assert.ok(!item.failed, kind);
    assert.equal(item.rows.length, 3);
    for (const row of item.rows) {
      near(Math.log(row.estimate), at('factor(Treatment)T') + row.at * at('factor(Treatment)T:Age'), `${kind} at ${row.at}`);
      assert.ok(row.lower < row.estimate && row.estimate < row.upper);
    }
    assert.deepEqual([item.test.df1, item.test.df2], [1, null]);
    // Lines of groups, each against its own middle, would hide the difference between the groups.
    assert.equal(Boolean(item.lines), kind === 'logistic', kind);
    if (item.lines) assert.ok(item.lines.every(({ y, lower, upper }) => lower >= 0 && lower <= y && y <= upper && upper <= 1));
  }
  // One coefficient stands for the combination: the test is that of the coefficient.
  const { fit, formula, at: _, ...rest } = FITS.logistic();
  near(effectsOf(fit, formula, rest).products[0].test.p, rs.glmSummary(fit).pValue[3], 'Wald');
});

test('a curve of ratios is drawn against a middle value of the column', () => {
  const formula = 'Surv(Months, Died) ~ factor(Treatment) + Age + I(Age^2)';
  const fit = tests.coxph(formula, data, {});
  const { curves: [curve] } = effectsOf(fit, formula, { ratio: 'hazardRatio', line: 'against' });
  near(curve.reference, rs.quantile(data.Age, 0.5), 'median');
  const [, linear, square] = fit.coefficients;
  for (const { x, y } of curve.lines) near(Math.log(y), linear * (x - curve.reference) + square * (x ** 2 - curve.reference ** 2), `at ${x}`);
  assert.deepEqual(curve.lines.filter(({ x }) => x === curve.reference).map(({ y, lower, upper }) => [y, lower, upper]), [[1, 1, 1]]);
  assert.equal(curve.bend.df1, 1);
});

test('a column of codes that the fit takes as categories is no number', () => {
  const formula = 'Grade ~ Site + Age + Site:Age';
  const fit = regression.polr(formula, data, { levels: { ...levels, Site: ['1', '2', '3'] } });
  const { products: [item], curves } = effectsOf(fit, formula, { ratio: 'oddsRatio', line: 'against' });
  assert.equal(item.aNumber, false);
  assert.deepEqual(curves, []);
  assert.deepEqual([...new Set(item.rows.map(({ contrast }) => contrast))], ['2 - 1', '3 - 1']);
  near(Math.log(item.rows[0].estimate), fit.coefficients.Site2 + item.rows[0].at * fit.coefficients['Site2:Age'], 'code 2');
});

test('robust errors of a logistic model apply to its odds ratios', () => {
  const formula = 'Cured ~ factor(Treatment) + factor(Site) + factor(Treatment):factor(Site)';
  const fit = rs.glm(formula, data, { family: 'binomial' });
  const robust = robustVariance({ rs, fit, kind: 'HC3' });
  const { products: [item] } = effectsOf(fit, formula, { ratio: 'oddsRatio', line: 'probability', robust });
  const limits = rs.coefci(fit, { ...robust, level: 0.95 });
  near(Math.log(item.rows[0].lower), limits.lower[limits.names.indexOf('factor(Treatment)T')], 'HC3');
});

test('the words are those of ratios, without short names, in tables and figures', () => {
  const variables = ['Cured', 'Treatment', 'Site', 'Age', 'Grade', 'Months', 'Died'].map((name) => ({ id: name, name, type: 'number' }));
  for (const make of Object.values(FITS)) {
    const { fit, formula, at: _, ...rest } = make();
    const effects = effectsOf(fit, formula, rest);
    for (const locale of ['ja', 'en', 'de']) {
      const record = { tableLocale: locale, inputSnapshot: { dataset: { variables, rows: [] } }, result: { formula, values: fit, effects } };
      const W = resultTableText(locale);
      const [table] = effectTables(record, { T: W, t: createTranslator(locale) });
      const figures = effectFigures(record, { W, locale });
      const text = JSON.stringify([table, figures.map(({ label, note, payload }) => [label, note, payload.xLabel, payload.yLabel])]);
      assert.doesNotMatch(text, /_x[0-9a-f]+_|\{\w+\}|undefined|NaN|Surv/);
      if (locale === 'ja') {
        assert.match(table.columns[1].label, /比 \(T \/ C\)/);
        assert.match(table.notes.join(), /区間が 1 を含むか/);
        assert.match(table.notes[0], /χ²\(1\)/);
      }
      assert.deepEqual([figures[0].payload.layers.reference, figures[0].payload.layers.log], [1, true]);
    }
  }
});
