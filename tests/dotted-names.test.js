// Settings whose own name holds a dot (geeglm: scale.fix, scale.value) reach the function under that name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPresetColumns } from '../src/data/analysis-presets.js';
import { withDottedNames } from '../src/generated/dotted-names.js';
import { generatedPresets } from '../src/generated/examples.js';
import { exampleData, runExample } from './helpers/generated-example.js';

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
