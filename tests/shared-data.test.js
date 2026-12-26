import test from 'node:test';
import assert from 'node:assert/strict';
import { invokeUiFunction } from '@numero-uno-jpn/rstats-ui';
import { bindings } from '../src/generated/bindings/index.js';
import { formDefinition } from '../src/generated/definition.js';
import { fieldVariables } from '../src/generated/form-state.js';
import { sharedFrame } from '../src/generated/shared-data.js';
import { exampleData, manifest, runExample } from './helpers/generated-example.js';

const example = (fn, id = 'sig-01') => {
  const binding = bindings.find((item) => item.fn === fn);
  const overload = binding.overloads.find((item) => item.id === id);
  return { binding, overload, example: overload.example };
};

test('equal data are one object; data that differ in a value, a name or a missing value are not', () => {
  const frame = sharedFrame({ x: [1, NaN, 3], g: ['a', null, 'b'] });
  assert.equal(sharedFrame({ x: [1, NaN, 3], g: ['a', null, 'b'] }), frame);
  assert.notEqual(sharedFrame({ x: [1, 2, 3], g: ['a', null, 'b'] }), frame);
  assert.notEqual(sharedFrame({ y: [1, NaN, 3], g: ['a', null, 'b'] }), frame);
  assert.notEqual(sharedFrame({ x: [1, NaN], g: ['a', null] }), frame);
});

test('mixed models of separate runs can be compared', async () => {
  for (const fn of ['lmerAnova', 'glmerAnova']) {
    const item = example(fn, 'sig-02');
    const table = await runExample(item, await exampleData(item.example.data));
    assert.equal(table.npar.length, 2, fn);
    assert.ok(table.npar[1] > table.npar[0], fn);
    assert.ok(Number.isFinite(table.Chisq[1]), fn);
  }
});

test('a field for numbers offers no column of words', async () => {
  const data = await exampleData({ sample: 'palmer-penguins' });
  for (const fn of ['table', 'unique', 'modes']) {
    const { binding, overload } = example(fn);
    const definition = formDefinition(manifest(binding.area), fn, overload.id);
    const control = definition.controls.find(({ path }) => path === 'x');
    const names = fieldVariables(data, control).map(({ name }) => name);
    assert.ok(names.includes('body_mass_g'), fn);
    assert.ok(!names.includes('species'), fn);
    // Such a column is refused: nothing that worked is taken away.
    assert.equal(invokeUiFunction(() => null, definition, { x: ['a', 'b', 'a'] }, {}).ok, false, fn);
  }
});

test('no example gives a column of words to a field for numbers', async () => {
  for (const binding of bindings) for (const overload of binding.overloads) {
    const chosen = overload.example;
    if (!chosen?.data) continue;
    const data = await exampleData(chosen.data);
    for (const control of formDefinition(manifest(binding.area), binding.fn, overload.id).controls) {
      const name = chosen.columns?.[control.path];
      if (overload.columns?.[control.path] !== 'values' || typeof name !== 'string') continue;
      assert.ok(control.widget !== 'numeric-vector-input' || ['number', 'integer'].includes(data.variables.find((variable) => variable.name === name).type), `${binding.fn} ${control.path}`);
    }
  }
});

test('pivotWider takes the names of the columns', async () => {
  const item = example('pivotWider');
  const data = await exampleData(item.example.data);
  const wide = await runExample(item, data);
  const [names, values] = ['options.namesFrom', 'options.valuesFrom'].map((path) => item.example.columns[path]);
  const kinds = [...new Set(data.rows.map((row) => row[names]))];
  assert.ok(kinds.every((kind) => kind in wide));
  assert.equal(wide[kinds[0]][0], data.rows.find((row) => row[names] === kinds[0])[values]);
});
