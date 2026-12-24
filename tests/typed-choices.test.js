import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolveCall } from '../src/generated/form-state.js';
import { shownControl } from '../src/generated/typed-control.js';

const at = (path) => fileURLToPath(new URL('../' + path, import.meta.url));

test('the choices read from the type definitions are up to date', () => {
  const made = execFileSync(process.execPath, [at('scripts/typed-choices.mjs'), '--print'], { encoding: 'utf8', cwd: at('.') });
  assert.equal(readFileSync(at('src/generated/typed-choices.js'), 'utf8').replaceAll('\r\n', '\n'), made, 'run: node scripts/typed-choices.mjs');
});

test('a setting of a few words is chosen, a number is typed as a number, and free text stays text', () => {
  const control = (path, extra = {}, words = []) => ({ path: 'options.' + path, widget: 'union-input', ...(words.length ? { choices: words.map((value) => ({ value })) } : {}), ...extra });
  const type = shownControl(control('type', { defaultExpression: 'two.sample' }, ['two.sample', 'one.sample', 'paired']), 'powerTTest');
  assert.deepEqual([type.widget, type.usual, type.choices.map(({ value }) => value)], ['select', 'two.sample', ['two.sample', 'one.sample', 'paired']]);
  assert.equal(shownControl(control('sigLevel'), 'powerTTest').widget, 'number-input');
  const effect = shownControl(control('d', {}, ['small', 'medium', 'large']), 'pwrTTest');
  assert.deepEqual([effect.widget, effect.words.map(({ value }) => value)], ['number-input', ['small', 'medium', 'large']]);
  // Beside words that are not all it takes, something of the user's own can be written.
  assert.equal(shownControl(control('breaks', {}, ['Sturges']), 'hist').free, true);
  assert.equal(type.free, undefined);
  // Several numbers at once, or names of the user's own, are still typed.
  assert.equal(shownControl(control('eqb'), 'tTOST').widget, 'union-input');
  assert.equal(shownControl(control('var', { widget: 'text-input' }), 'emtrends').widget, 'text-input');
});

test('a list of numbers can be taken from a column, down to its last value', () => {
  const definition = { controls: [{ path: 'x', widget: 'numeric-vector-input', required: true }], initialValues: {} };
  const dataset = { variables: [{ id: 'v', name: 'time', type: 'number', role: 'continuous' }], rows: [{ time: 1 }, { time: null }, { time: 3 }, { time: null }] };
  const call = (x) => resolveCall({ definition, overload: { id: 'sig-01' }, state: { values: { x }, slots: {}, levels: {} }, dataset });
  assert.deepEqual(call({ column: 'v' }).values.x, [1, NaN, 3]);
  assert.deepEqual(call({ column: 'v' }).columnIds, ['v']);
  assert.deepEqual(call([4, 5]).values.x, [4, 5]);
  assert.equal(call({ column: 'gone' }).problems[0].code, 'columnMissing');
});
