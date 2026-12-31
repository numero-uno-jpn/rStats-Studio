// Settings whose own name holds a dot (geeglm: scale.fix, scale.value) reach the function under that name,
// and those the function has another default for (step: direction) always reach it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { lm } from '@numero-uno-jpn/rstats';
import * as area from '@numero-uno-jpn/rstats/tests';
import { applyPresetColumns } from '../src/data/analysis-presets.js';
import { withDottedNames } from '../src/generated/dotted-names.js';
import { formDefinition } from '../src/generated/definition.js';
import { exampleFormState, generatedPresets } from '../src/generated/examples.js';
import { resolveCall } from '../src/generated/form-state.js';
import { functionMetadata, notebookModels } from '../src/generated/run.js';
import { exampleData, manifest, runExample } from './helpers/generated-example.js';

test('a fixed scale of generalized estimating equations is used', async () => {
  const [preset] = generatedPresets('rs:geeglm');
  const data = applyPresetColumns(preset, await exampleData(preset.data));
  const { example } = preset.generated;
  const scale = async (values) => (await runExample({ ...preset.generated, example: { ...example, values: { ...example.values, ...values } } }, data)).scale;
  assert.notEqual([await scale({})].flat()[0], 1);
  assert.equal([await scale({ 'options.scale.fix': true })].flat()[0], 1);
  assert.equal([await scale({ 'options.scale.fix': true, 'options.scale.value': 2 })].flat()[0], 2);
});

test('the arguments of the other functions are passed as they are', () => {
  const args = ['y ~ x', { scale: { fix: true } }];
  assert.equal(withDottedNames('glm', args), args);
  assert.deepEqual(withDottedNames('geeglm', args), ['y ~ x', { 'scale.fix': true }]);
  assert.deepEqual(args[1], { scale: { fix: true } }, 'the given options are not changed');
});

// y ~ a + e with both directions, y ~ a going backward only (claude-code-work #270).
const CHOICE = {
  y: [6, 13, 6, 13, 7, 10, 6, 3, 16, 11, 5, 10], a: [1, 8, 2, 6, 2, 5, 2, 0, 9, 5, 2, 4], b: [6, 4, 2, 6, 1, 2, 6, 1, 5, 7, 2, 2],
  c: [8, 13, 5, 12, 4, 7, 11, 2, 16, 13, 5, 7], e: [-4, 5, 0, 0, 1, 4, 0, 1, 7, 1, 2, 5],
};
test('the direction of a stepwise selection is the one chosen on the screen, the usual one too', async () => {
  const fit = lm('y ~ a + b + c + e', CHOICE);
  const names = Object.keys(CHOICE);
  const dataset = { id: 'choice', variables: names.map((name) => ({ id: name, name, label: name, type: 'number', measure: 'continuous' })), rows: CHOICE.y.map((_, at) => Object.fromEntries(names.map((name) => [name, CHOICE[name][at]]))) };
  const records = [{ id: 'card', section: 'rs:lm', result: { values: fit }, dependencies: { columnIds: names } }];
  for (const fn of ['step', 'stepAIC']) {
    const { default: { overloads: [overload] } } = await import(`../src/generated/bindings/tests/${fn}.js`);
    const definition = formDefinition(manifest('tests'), fn, overload.id);
    const overloadMetadata = functionMetadata(manifest('tests'), fn).overloads.find(({ id }) => id === overload.id);
    const shown = exampleFormState({ definition, overload, example: overload.example, variables: dataset.variables, modelCards: { fit: ['card'] } });
    assert.equal(shown.values['options.direction'], 'both', fn);
    const selected = (direction) => {
      const state = { ...shown, values: { ...shown.values, 'options.direction': direction } };
      const call = resolveCall({ definition, overloadMetadata, overload, state, dataset, models: notebookModels(records) });
      let given;
      const outcome = invokeUiFunction((...args) => { given = withDottedNames(fn, args); return area[fn](...given); }, definition, call.values, call.context);
      assert.ok(outcome.ok, JSON.stringify(outcome.errors));
      assert.equal(given[2].direction, direction, fn);
      return outcome.value.fit.formula.replaceAll(' ', '');
    };
    assert.equal(selected('both'), 'y~a+e', fn);
    assert.equal(selected('backward'), 'y~a', fn);
  }
});
