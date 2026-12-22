import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bindings } from '../src/generated/bindings/index.js';
import { formulaAliases } from '../src/services/analysisData.js';
import { runOpened } from './helpers/wizard-harness.js';

// The order of categories in the generated forms and the model screens. Expected values: R 4.5.2 (survival, MASS, betareg,
// nnet, PMCMRplus, psych) with these rows and factor(w, c("none", "mild", "severe")).
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const round = (value) => Math.round(100 * value) / 100;
const W = ['none', 'mild', 'severe'];
const rows = Array.from({ length: 72 }, (_, i) => {
  const g = i % 3;
  const a = 20 + Math.floor(30 * random());
  return { k: [4, 12, 30][g], w: W[g], a, y: round(g * 0.8 + 3 * random() + a / 20), z: round(g + 2 * random()), u: round(0.05 + 0.25 * random() + 0.2 * g), t: 1 + Math.floor(40 * random()), e: random() < 0.7 ? 1 : 0, o: ['lo', 'md', 'top'][Math.floor(3 * random())], c: Math.floor(4 * random()), b: random() < 0.3 + 0.2 * g ? 'yes' : 'no', block: 1 + Math.floor(i / 3), r1: [1, 2, 3, 10][Math.floor(4 * random())] };
});
rows.forEach((row, i) => { row.r2 = i % 3 ? row.r1 : [1, 2, 3, 10][(i / 3) % 4]; });
const V = (name, type, role, levels) => ({ id: 'v-' + name, name, type, role, ...(levels ? { levels } : {}) });
const variables = [
  V('k', 'integer', 'nominal'), V('w', 'text', 'nominal', W), V('a', 'integer', 'continuous'), V('y', 'number', 'continuous'), V('z', 'number', 'continuous'), V('u', 'number', 'continuous'), V('t', 'integer', 'continuous'),
  V('e', 'integer', 'nominal'), V('o', 'text', 'nominal', ['top', 'lo', 'md']), V('c', 'integer', 'nominal'), V('b', 'text', 'nominal'), V('block', 'integer', 'nominal'), V('r1', 'integer', 'ordinal'), V('r2', 'integer', 'ordinal'),
];
const dataset = { rows, variables };
const turned = { rows: [...rows.slice(31), ...rows.slice(0, 31)].reverse(), variables };
const withLevels = (name, levels) => ({ rows, variables: variables.map((item) => (item.name === name ? { ...item, levels } : item)) });
const near = (actual, expected, tolerance = 1e-5) => {
  const list = [...(actual ?? [])];
  assert.equal(list.length, expected.length, JSON.stringify(list));
  expected.forEach((value, i) => assert.ok(Math.abs(list[i] - value) <= tolerance * Math.max(1, Math.abs(value)), `${list[i]} is not ${value}`));
};
const generated = async (fn, example, data = dataset, key = 'sig-01') => (await runOpened({ section: 'rs:' + fn, key, example }, data)).values;
const numbers = (value) => (Array.isArray(value) || ArrayBuffer.isView(value) ? [...value] : Object.values(value));

test('coded numbers and ordered words are categories in the forms without a levels option', async () => {
  const cox = (predictor, data) => generated('coxph', { slots: { time: 't', event: 'e', covariates: ['a', predictor] } }, data, 'sig-02');
  for (const data of [dataset, turned]) for (const predictor of ['k', 'w']) near(numbers((await cox(predictor, data)).coefficients), [-0.01291166003, -0.56586086745, -0.37550260859]);
  near(numbers((await cox('k', withLevels('k', ['30', '4', '12']))).coefficients), [-0.01291166003, 0.37550260859, -0.19035825886]);
  for (const predictor of ['k', 'w']) {
    near(numbers((await generated('rlm', { slots: { response: 'y', predictors: ['a', predictor] } }, turned)).coefficients), [1.33533694997, 0.05221234823, 0.75848826746, 1.58806049255], 1e-4);
    near(numbers((await generated('tobit', { slots: { response: 'y', predictors: ['a', predictor] } })).coefficients).slice(0, 4), [1.33533694997, 0.05221234823, 0.75848826746, 1.58806049255], 1e-4);
    near(numbers((await generated('betareg', { slots: { response: 'u', predictors: ['a', predictor] } })).coefficients).flat().slice(0, 4), [-1.635102224447, 0.000344141539, 1.06999455297, 1.982886601374], 1e-4);
  }
});

test('the outcome of a multinomial model is compared with the first category of its order', async () => {
  const fit = await generated('multinom', { slots: { response: 'o', predictors: ['a'] } }, turned);
  assert.deepEqual([...fit.levels].map(String), ['top', 'lo', 'md']);
  near([...fit.coefficients].flat().sort((x, y) => x - y), [-0.35348334824, 0.830195868658, -0.009635582934, -0.021848700338].sort((x, y) => x - y), 1e-3);
});

test('without an order of their own, words are taken by the alphabet and not by the rows', async () => {
  for (const data of [dataset, turned]) {
    near(numbers((await generated('glm', { slots: { response: 'b', predictors: ['a', 'w'] }, values: { 'options.family': 'binomial' } }, data)).coefficients), [-1.51079156875, 0.005136802772, 1.494287808342, 1.500050143374]);
    // Few different counts, taken for categories by the import: still a number as the outcome.
    near(numbers((await generated('glm', { slots: { response: 'c', predictors: ['a', 'w'] }, values: { 'options.family': 'poisson' } }, data)).coefficients), [0.05703504703, 0.01773202768, -0.32555455639, -0.12086981808]);
  }
  const statistic = async (data) => (await generated('jonckheereTest', { columns: { x: 'y', g: 'w' } }, data)).pValue;
  const plain = (data) => ({ ...data, variables: variables.map(({ levels, ...item }) => item) });
  assert.equal(await statistic(plain(dataset)), await statistic(plain(turned)));
  near([await statistic(turned)], [8.63675736e-07], 1e-9);
});

test('a category found only in rows left out of the calculation adds nothing', async () => {
  const pairs = [[10, 'yes', 'yes'], [15, 'yes', 'no'], [4, 'no', 'yes'], [8, 'no', 'no']].flatMap(([n, a, b]) => Array.from({ length: n }, () => ({ a, b })));
  const columns = [V('a', 'text', 'nominal'), V('b', 'text', 'nominal')];
  for (const extra of [[], [{ a: null, b: 'unknown' }], [{ a: null, b: 'unknown' }, { a: 'x', b: null }]]) near([(await generated('mcnemarTest', { columns: { x: 'a', y: 'b' } }, { rows: [...extra, ...pairs], variables: columns })).pValue], [0.02178], 1e-4);
  const code = { yes: 1, no: 0 };
  const coded = [{ a: 9, b: null }, ...pairs.map(({ a, b }) => ({ a: code[a], b: code[b] }))];
  near([(await generated('mcnemarTest', { columns: { x: 'a', y: 'b' } }, { rows: coded, variables: [V('a', 'integer', 'nominal'), V('b', 'integer', 'nominal')] })).pValue], [0.02178], 1e-4);
  for (const [name, value] of [['w', 'ghost'], ['k', 99]]) {
    const groups = (data) => generated('jonckheereTest', { columns: { x: 'y', g: name } }, data);
    near([(await groups({ rows: [{ ...rows[0], [name]: value, y: null }, ...rows], variables })).pValue], [(await groups(dataset)).pValue], 1e-12);
  }
  const ghost = { ...rows[0], w: 'ghost', y: null };
  near(numbers((await generated('rq', { slots: { response: 'y', predictors: ['w'] } }, { rows: [ghost, ...rows], variables })).coefficients), numbers((await generated('rq', { slots: { response: 'y', predictors: ['w'] } })).coefficients));
});

test('weighted kappa takes the ratings by size, and words in their order', async () => {
  const kappa = async (data) => (await generated('kappa2', { columns: { ratings: ['r1', 'r2'] }, values: { 'options.weight': 'squared' } }, data)).value;
  near([await kappa(dataset)], [0.5787164015], 1e-8);
  const word = { 1: 'never', 2: 'rarely', 3: 'often', 10: 'always' };
  const words = { rows: rows.map((row) => ({ r1: word[row.r1], r2: word[row.r2] })), variables: ['r1', 'r2'].map((name) => V(name, 'text', 'ordinal', Object.values(word))) };
  near([await kappa(words)], [0.5787164015], 1e-8);
});

test('the model screens compare with the first category, also inside factor()', async () => {
  const alias = Object.fromEntries(variables.map((item, i) => [item.name, 'v' + (i + 1)]));
  const lm = async (term, data) => numbers((await runOpened({ section: 'regression', settings: { outcomeVariable: 'v-y', predictorVariable: 'v-a', regressionFormula: `${alias.y} ~ ${alias.a} + ${term}` } }, data)).values.coefficients);
  for (const term of [alias.w, `factor(${alias.w})`]) near(await lm(term, dataset), [1.33533694997, 0.05221234823, 0.75848826746, 1.58806049255]);
  near(await lm(`factor(${alias.k})`, withLevels('k', ['30', '4', '12'])), [2.92339744252, 0.05221234823, -1.58806049255, -0.82957222509]);
  const glm = await runOpened({ section: 'glm', settings: { glmResponseVariable: 'v-c', glmPredictorVariables: ['v-a', 'v-w'], glmFamily: 'poisson', glmLink: 'log', glmFormula: `${alias.c} ~ ${alias.a} + factor(${alias.w})` } }, dataset);
  assert.match(glm.text, /0\.0177/); assert.match(glm.text, /-0\.325/); assert.match(glm.text, /-0\.120/);
  const hidden = { ...dataset, variables: variables.slice(1), allVariables: variables };
  for (const data of [dataset, hidden]) for (const term of [alias.w, `factor(${alias.k})`]) {
    const cox = await runOpened({ section: 'coxph', settings: { coxTimeVariable: 'v-t', coxStatusVariable: 'v-e', coxEventValue: '1', coxPredictorVariables: ['v-a', 'v-w'], coxStrataVariable: '', coxFormula: `Surv(${alias.t}, ${alias.e}) ~ ${alias.a} + ${term}` } }, data);
    assert.match(cox.text, /-0\.5659/); assert.match(cox.text, /-0\.3755/);
  }
  const ordinal = await runOpened({ section: 'regression', settings: { regressionModelType: 'ordinal', ordinalResponseVariable: 'v-o', ordinalPredictorVariables: ['v-w', 'v-a'], ordinalPlotVariable: 'v-w', ordinalFormula: '' } }, withLevels('o', ['lo', 'md', 'top']));
  assert.match(ordinal.text, /0\.01135/); assert.match(ordinal.text, /0\.1676/);
});

test('the column numbers shown count the columns marked as not used', () => {
  assert.deepEqual(formulaAliases({ variables: variables.slice(1, 3), allVariables: variables }).map((item) => item.alias), ['v2', 'v3']);
});

test('no form with predictors or an order of groups leaves them without levels', () => {
  const missing = [];
  for (const binding of bindings) {
    const manifest = JSON.parse(readFileSync(new URL(`../node_modules/@numero-uno-jpn/rstats-ui/metadata/${binding.area}.json`, import.meta.url)));
    const overloads = manifest.functions.find((item) => item.name === binding.fn)?.overloads ?? [];
    for (const overload of binding.overloads) {
      const keys = overloads.find((item) => item.id === overload.id)?.contractArguments?.find((item) => item.id === 'options')?.options?.find((item) => item.id === 'levels')?.keys ?? [];
      for (const [name, slot] of Object.entries(overload.formula?.slots ?? {})) {
        if (!slot.multiple || overload.factorTerms || overload.levelSlots?.includes(name)) continue;
        if (!keys.some((key) => key.keysFrom === 'data' && (key.role ?? 'predictor') === slot.role)) missing.push(`${binding.fn} ${overload.id} ${name}`);
      }
    }
  }
  // These two reshape or count rows and fit no model.
  assert.deepEqual(missing.filter((item) => !/^(replications|survSplit) /.test(item)), []);
});
