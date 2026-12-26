// The content of a model in the generated forms (src/generated/model-parts.js): the same field and the same effects in all of them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as emm from '@numero-uno-jpn/rstats/emmeans';
import { glmer, lmer } from '@numero-uno-jpn/rstats/mixed';
import { modelEffects } from '../src/analyses/model-effects.js';
import { bindingFor } from '../src/generated/catalog.js';
import { isByHand, modelParts, predictorSlot } from '../src/generated/model-parts.js';

const FUNCTIONS = ['lm', 'glm', 'glmNb', 'polr', 'clm', 'lmer', 'glmer', 'clmm', 'coxph', 'coxme', 'aov', 'manova', 'lda', 'naiveBayes', 'ppr', 'betareg', 'geeglm', 'multinom', 'rlm', 'rq', 'tobit', 'survreg'];
const variables = ['y', 'x', 'g', 'id'].map((name) => ({ id: name, name, type: 'number', role: 'continuous' }));
const names = new Map(variables.map(({ id }) => [id, id]));
const dataset = { variables, rows: [] };

test('every analysis with several predictors has the field', () => {
  for (const fn of FUNCTIONS) assert.ok(bindingFor(`rs:${fn}`).overloads.some((overload) => predictorSlot(fn, overload)), fn);
  assert.equal(modelParts('tTest'), null);
});

test('buttons only where the result answers them; the change of each person only in the mixed models that take it', () => {
  for (const fn of FUNCTIONS) assert.equal(modelParts(fn).additions.length > 0, modelParts(fn).scale !== null, fn);
  assert.deepEqual(FUNCTIONS.filter((fn) => modelParts(fn).slopes), ['lmer', 'glmer']);
});

test('what was added to the chosen columns is not a formula written by hand', () => {
  const overload = bindingFor('rs:lmer').overloads[0];
  const state = (formula) => ({ overloadId: overload.id, slots: { response: 'y', predictors: ['x', 'g'], group: 'id' }, values: {}, formula });
  const byHand = (formula) => isByHand(state(formula), overload, names, dataset);
  for (const formula of [null, 'y ~ x + g + (1 | id)', 'y ~ x + g + x:g + (1 | id)', 'y ~ ns(x, 3) + g + (1 + x | id)']) assert.equal(byHand(formula), false, String(formula));
  for (const formula of ['y ~ x + (1 | id)', 'g ~ x + y + (1 | id)', 'y ~ x + g + (1 | id/g)', 'y ~ x %in% g']) assert.equal(byHand(formula), true, formula);
});

test('effects of a mixed model: those its coefficients give', () => {
  let seed = 5;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const data = { y: [], b: [], x: [], g: [], id: [] };
  for (let i = 0; i < 240; i += 1) {
    const person = i % 24;
    const y = 0.5 * (person % 2) + 0.1 * (i % 10) + (person % 5) * 0.3 + next();
    data.y.push(y); data.b.push(y > 1.7 ? 1 : 0); data.x.push(i % 10); data.g.push('CT'[person % 2]); data.id.push(`p${person}`);
  }
  const cases = [
    ['y ~ g + x + x:g + (1 | id)', (formula) => lmer(formula, data, {}), modelParts('lmer').scale, (value) => value],
    ['b ~ g + x + x:g + (1 | id)', (formula) => glmer(formula, data, { family: 'binomial' }), modelParts('glmer').scale, Math.exp],
  ];
  for (const [formula, make, scale, shown] of cases) {
    const fit = make(formula);
    const effects = modelEffects({ emm, quantile: (values, p) => [...values].sort((a, b) => a - b)[Math.floor(p * (values.length - 1))], fit, formula, data, level: 0.95, ...scale(fit, {}) });
    assert.equal(effects.repeated, true);
    const at = (test) => fit.fixef[fit.fixefNames.findIndex(test)];
    const [slope, change] = [at((name) => name === 'x'), at((name) => name.includes(':'))];
    const got = effects.products[0].rows.map(({ estimate }) => estimate);
    [shown(slope), shown(slope + change)].forEach((value, i) => assert.ok(Math.abs(got[i] - value) < 1e-6 * Math.max(1, Math.abs(value)), `${formula}: ${got[i]} / ${value}`));
  }
});
