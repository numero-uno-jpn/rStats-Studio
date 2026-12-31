// What the review of all screens found (docs/UI_SPECIFICATION.ja.md §96): number inputs, the columns a field offers, texts of
// results that read as their opposite, and one order of groups for tables and figures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOrder } from '../src/charts/chart-values.js';
import { bindings } from '../src/generated/bindings/index.js';
import { formDefinition } from '../src/generated/definition.js';
import { generatedPresets } from '../src/generated/examples.js';
import { controlKind, fieldVariables } from '../src/generated/form-state.js';
import { withAddedSettings } from '../src/services/added-settings.js';
import { orderedLevels } from '../src/services/data-definitions.js';
import { percentLevel } from '../src/services/forecast-level.js';
import { nextNumber, stepFor } from '../src/services/number-keys.js';
import { exampleData, manifest } from './helpers/generated-example.js';

test('the arrow keys go on from the value and stop at the ends', () => {
  const press = (value, up, range = {}) => nextNumber(value, up, { ...range, step: stepFor(value, range) });
  const level = { step: 'any', min: 0.001, max: 0.999 };
  assert.deepEqual([press(0.95, true, level), press(0.95, false, level), press(0.99, true, level), press(0.9, false, level)], [0.96, 0.94, 0.999, 0.89]);
  assert.deepEqual([press(0.95, true), press(0.05, false), press(0, true, { min: 0, max: 1 }), press(1, false, { min: 0, max: 1 })], [0.96, 0.04, 0.01, 0.99]);
  // A step that does not start at the least value.
  assert.deepEqual([press(0.95, true, { ...level, step: '0.01' }), press(0.01, false, { ...level, step: '0.01' })], [0.96, 0.001]);
  assert.deepEqual([press(1.25, true), press(12, false), press(5e-7, true), press(-0.3567, true)], [1.26, 11, 6e-7, -0.3566]);
  // What is outside already is not moved further, nor into the range by itself.
  assert.equal(press(95, true, level), 95);
});

test('every column of an example is one that its field offers', async () => {
  const wrong = [];
  for (const binding of Object.values(bindings).flat()) {
    for (const preset of generatedPresets(`rs:${binding.fn}`)) {
      const { overload, example } = preset.generated;
      const data = await exampleData(preset.data);
      const definition = formDefinition(manifest(binding.area), binding.fn, overload.id);
      for (const [path, name] of Object.entries(example.columns ?? {})) {
        const control = definition.controls.find((item) => item.path === path);
        if (typeof name !== 'string' || !control || !['values', 'name'].includes(controlKind(control, overload))) continue;
        const offered = fieldVariables(data, control, { accepted: overload.scales?.[path] ?? control.acceptedScales });
        if (!offered.some((variable) => variable.name === name)) wrong.push(`${binding.fn} ${overload.key ?? overload.id} ${path}`);
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test('figures have the groups in the order of the tables', () => {
  const groups = ['標準治療', '新薬 (高用量)', '新薬 (低用量)', 'Dose 10', 'Dose 2'];
  const variable = { name: 'g', type: 'text', role: 'nominal' };
  assert.deepEqual(levelOrder(variable, groups), orderedLevels(variable, groups));
  assert.deepEqual(levelOrder({ name: 'n', type: 'number' }, ['10', '2', '1']), ['1', '2', '10']);
});

test('the level of a prediction interval is set like the others, also in saved cards', () => {
  assert.deepEqual([percentLevel(0.95), percentLevel('0.999'), percentLevel(0.07)], [95, 99.9, 7]);
  for (const wrong of [95, 1, 0, '', null, 'x']) assert.ok(Number.isNaN(percentLevel(wrong)), String(wrong));
  assert.equal(withAddedSettings({ arimaLevel: 80 }, 'arima').arimaLevel, 0.8);
  assert.equal(withAddedSettings({ etsLevel: '95' }, 'ets').etsLevel, 0.95);
  assert.equal(withAddedSettings({ etsLevel: 0.9 }, 'ets').etsLevel, 0.9);
});
