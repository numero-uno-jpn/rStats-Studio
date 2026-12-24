import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { formDefinition } from '../src/generated/definition.js';
import { bindings } from '../src/generated/bindings/index.js';
import { exampleFormState } from '../src/generated/examples.js';
import { resolveCall } from '../src/generated/form-state.js';
import { entryPointOf, functionMetadata } from '../src/generated/run.js';

// A list of levels makes categories of a number in rStats.js: an amount (age) must stay one slope in every model form,
// and numbers that are codes (measurement level nominal or ordinal) must be categories.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rows = Array.from({ length: 240 }, (_, i) => {
  const age = 20 + Math.floor(8 * random());
  const visit = 1 + (i % 4);
  return { age, visit, person: Math.floor(i / 4) + 1, y: 0.3 * age + visit + 3 * random(), b: random() < 0.5 ? 0 : 1, h: 1 + Math.floor(3 * random()), c: Math.floor(5 * random()) };
});
const V = (name, type, role) => ({ id: 'v-' + name, name, type, role });
const dataset = {
  rows, variables: [V('age', 'integer', 'continuous'), V('visit', 'integer', 'nominal'), V('person', 'integer', 'nominal'), V('y', 'number', 'continuous'), V('b', 'integer', 'nominal'), V('h', 'integer', 'ordinal'), V('c', 'integer', 'continuous')],
};

function callOf(fn, response, values = {}) {
  const binding = bindings.find((item) => item.fn === fn);
  const manifest = JSON.parse(readFileSync(new URL(`../node_modules/@numero-uno-jpn/rstats-ui/metadata/${binding.area}.json`, import.meta.url)));
  const overload = binding.overloads.find((item) => item.formula);
  const metadata = functionMetadata(manifest, fn);
  const definition = formDefinition(manifest, fn, overload.id);
  const slots = Object.fromEntries(Object.entries(overload.formula.slots).map(([name, slot]) => [name, slot.role === 'response' ? response : slot.role === 'predictor' ? (slot.multiple ? ['age', 'visit'] : 'age') : 'person']));
  const state = exampleFormState({ definition, overload, example: { slots, values, ...(fn === 'geeglm' ? { columns: { 'options.id': 'person' } } : {}) }, variables: dataset.variables });
  return { metadata, definition, call: resolveCall({ definition, overloadMetadata: metadata.overloads.find((item) => item.id === overload.id), overload, state, dataset }) };
}

const models = [
  ['lm', 'y'], ['glm', 'b', { 'options.family': 'binomial' }], ['glmNb', 'c'], ['rq', 'y'], ['aov', 'y'], ['polr', 'h'], ['clm', 'h'], ['clmm', 'h'], ['multinom', 'h'],
  ['lmer', 'y'], ['glmer', 'b', { 'options.family': 'binomial' }], ['geeglm', 'y'],
].filter(([fn]) => bindings.some((item) => item.fn === fn && item.overloads.some((overload) => overload.formula)));

for (const [fn, response, values] of models) {
  test(`${fn}: age is an amount, the numbered visits are categories`, async () => {
    const { metadata, definition, call } = callOf(fn, response, values);
    assert.deepEqual(call.problems, []);
    const levels = call.values['options.levels'] ?? {};
    assert.equal('age' in levels, false);
    if (call.values.formula.includes('visit')) assert.deepEqual(levels.visit, [1, 2, 3, 4]);
    const api = await import('@numero-uno-jpn/rstats/' + entryPointOf(metadata));
    const outcome = invokeUiFunction(api[fn], definition, call.values, call.context);
    assert.ok(outcome.ok, JSON.stringify(outcome.errors));
    const text = JSON.stringify(outcome.value);
    assert.equal(/"age2\d"/.test(text), false, 'no coefficient for a single age');
    if (fn === 'lmer' || fn === 'lm') assert.match(text, /"visit3"/);
  });
}
