// The words that rstats-ui gives for settings that rStats.js declares only as a string (typed-control.js), and the calculations that find the
// value left out (`solves` in the bindings): each is given to the function itself, so that no form offers what it refuses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bindingFor } from '../src/generated/catalog.js';
import { solvedPaths } from '../src/generated/form-state.js';
import { resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { DECLARED_WORDS, shownControl } from '../src/generated/typed-control.js';

const api = {};
for (const area of ['tests', 'regression', 'multivariate', 'descriptive', 'emmeans', 'smoothing']) Object.assign(api, await import('@numero-uno-jpn/rstats/' + area).catch(() => ({})));

let seed = 1;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const points = Array.from({ length: 30 }, () => [random() * 5, random(), random()]);
const x = points.map((row) => row[0]);
const binary = x.map((value) => (value + random() * 4 > 4.5 ? 1 : 0));
const data = { y: x.map((value) => Math.round(value * 2) + 1), b: binary, x: points.map((row) => row[1]), g: points.map((_, index) => 'abc'[index % 3]), h: binary.map((value) => 'uv'[value]), id: points.map((_, index) => Math.floor(index / 3)) };
const curve = api.roc(binary, x);
const grid = () => api.emmeans(api.lm('y ~ g * h', data), ['g'], { by: ['h'] });
const CALLS = {
  'dist.options.method': (method) => api.dist(points, { method }),
  'hclust.options.method': (method) => api.hclust(api.dist(points), { method }),
  'density.options.kernel': (kernel) => api.density(x, { kernel }),
  'smoothRoc.options.kernel': (kernel) => api.smoothRoc(curve, { method: 'density', kernel }),
  'glmNb.options.link': (link) => api.glmNb('y ~ x', data, { link }),
  'geeglm.options.family': (family) => api.geeglm(/binomial/.test(family) ? 'b ~ x' : 'y ~ x', data, { id: 'id', family }),
  // Not every link fits every response: probabilities for these, amounts for the others.
  'geeglm.options.link': (link) => api.geeglm(['logit', 'probit', 'cloglog', 'cauchit'].includes(link) ? 'b ~ x' : 'y ~ x', data, { id: 'id', family: ['logit', 'probit', 'cloglog', 'cauchit'].includes(link) ? 'binomial' : 'gaussian', link }),
  'emmTest.options.crossAdjust': (crossAdjust) => api.emmTest(grid(), { crossAdjust }),
  'kmeans.options.algorithm': (algorithm) => api.kmeans(points, points.slice(0, 2), { algorithm }),
  'emmSummary.options.crossAdjust': (crossAdjust) => api.emmSummary(grid(), { crossAdjust }),
  'emmeans.options.weights': (weights) => api.emmeans(api.lm('y ~ g + h', data), ['g'], { weights }),
  'emtrends.options.weights': (weights) => api.emtrends(api.lm('y ~ g * x + h', data), ['g'], { var: 'x', weights }),
};

const manifests = {};
function shownOf(key) {
  const [fn, ...path] = key.split('.');
  const { area, overloads: [{ id }] } = bindingFor('rs:' + fn);
  const manifest = (manifests[area] ??= JSON.parse(readFileSync(new URL(`../node_modules/@numero-uno-jpn/rstats-ui/metadata/${area}.json`, import.meta.url), 'utf8')));
  return shownControl(resolveUiDefinition(manifest, fn, id).controls.find((control) => control.path === path.join('.')), fn);
}

test('each word offered for a setting declared as a string is one the function takes, and the default is its own', () => {
  for (const key of Object.keys(DECLARED_WORDS)) assert.ok(CALLS[key], key);
  const refused = [];
  for (const key of Object.keys(CALLS)) {
    const { choices, usual } = shownOf(key);
    const words = choices.map(({ value }) => value);
    for (const word of words) try { CALLS[key](word); } catch (error) { refused.push(`${key} = ${word}: ${error.message}`); }
    const text = (value) => JSON.stringify(value, (name, item) => (['call', 'args', 'options', 'model', 'fitOptions'].includes(name) ? undefined : item));
    if (usual) assert.equal(text(CALLS[key](usual)), text(CALLS[key](undefined)), `${key}: ${usual} is not what the function does by itself`);
  }
  assert.deepEqual(refused, []);
});

// Values that go together, for each calculation; what is left out is found again.
const DESIGNS = {
  powerTTest: { n: 64, delta: 0.5, power: 0.8 }, powerPropTest: { n: 162, p1: 0.3, p2: 0.45, power: 0.8 }, powerAnovaTest: { groups: 4, n: 20, betweenVar: 1, withinVar: 6, power: 0.7 },
  pwrTTest: { n: 64, d: 0.5, power: 0.8 }, pwrT2nTest: { n1: 60, n2: 70, d: 0.5, power: 0.8 }, pwrNormTest: { n: 87, d: 0.3, power: 0.8 }, pwr2pTest: { n: 98, h: 0.4, power: 0.8 },
  pwr2p2nTest: { n1: 100, n2: 96, h: 0.4, power: 0.8 }, pwrPTest: { n: 87, h: 0.3, power: 0.8 }, pwrChisqTest: { N: 87, w: 0.3, power: 0.8, df: 1 }, pwrF2Test: { u: 2, v: 64, f2: 0.15, power: 0.8 },
  pwrRTest: { n: 84, r: 0.3, power: 0.8 }, pwrAnovaTest: { k: 4, n: 45, f: 0.25, power: 0.8 }, wpCorrelation: { n: 84, r: 0.3, power: 0.8 }, wpRmanova: { n: 77, ng: 3, nm: 4, f: 0.36, power: 0.8 },
  powerRocTest: { ncases: 18, ncontrols: 18, auc: 0.8, power: 0.93 },
};
const EPI = { epiSssupc: [105, 100, 10, 1], epiSsninfc: [100, 100, 10, 5], epiSsequc: [100, 100, 10, 5], epiSssupb: [0.6, 0.4, 0.05], epiSsninfb: [0.5, 0.5, 0.1], epiSsequb: [0.5, 0.5, 0.1] };

test('each value a form offers to find is found from the others', async () => {
  const { bindings } = await import('../src/generated/bindings/index.js');
  const offered = bindings.flatMap((binding) => binding.overloads.filter((overload) => overload.solves).map((overload) => ({ fn: binding.fn, solves: overload.solves })));
  assert.deepEqual(offered.map(({ fn }) => fn).sort(), [...Object.keys(DESIGNS), ...Object.keys(EPI)].sort());
  for (const { fn, solves } of offered) for (const paths of solves) {
    const names = paths.map((path) => path.replace('options.', ''));
    const given = Object.fromEntries(Object.entries(DESIGNS[fn] ?? { n: 800, power: 0.8 }).filter(([name]) => !names.includes(name)));
    const found = EPI[fn] ? api[fn](...EPI[fn], given) : api[fn](given);
    if (EPI[fn]) { assert.ok((names[0] === 'n' ? found.nTotal : found.power) > 0, `${fn}: ${names}`); continue; }
    for (const name of names) assert.ok(Math.abs(found[name] / DESIGNS[fn][name] - 1) < 0.12, `${fn}: ${name} = ${found[name]}, not about ${DESIGNS[fn][name]}`);
  }
});

test('what is to be found is the choice made, or else the first value that is empty', () => {
  const [overload] = bindingFor('rs:pwrTTest').overloads;
  assert.deepEqual(solvedPaths(overload, { values: {} }), ['options.n']);
  assert.deepEqual(solvedPaths(overload, { values: { 'options.n': 30, 'options.d': 0.5 } }), ['options.power']);
  assert.deepEqual(solvedPaths(overload, { values: {}, solve: 'options.d' }), ['options.d']);
  assert.deepEqual(solvedPaths(overload, { values: { 'options.n': 30, 'options.d': 0.5, 'options.power': 0.8 } }), []);
  assert.deepEqual(solvedPaths(bindingFor('rs:tTest')?.overloads[0], { values: {} }), []);
});
