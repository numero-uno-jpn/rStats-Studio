// A setting chosen in a generated form is what is calculated with (Issue #50): in the place where the function takes it, also
// when it is the value rstats-ui gives as the default, and as a number where the function takes one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { formDefinition, withParts } from '../src/generated/definition.js';
import { createFormState } from '../src/generated/form-state.js';
import { exampleData, manifest, runExample } from './helpers/generated-example.js';

const load = async (area, fn) => (await import(`../src/generated/bindings/${area}/${fn}.js`)).default;
async function calculate(area, fn, at, values = {}, more = {}) {
  const binding = await load(area, fn);
  const overload = binding.overloads[at];
  const example = { ...overload.example, ...more, values: { ...overload.example.values, ...values } };
  const made = {};
  const value = await runExample({ binding, overload, example }, await exampleData(example.data), 0, made);
  return { value, given: made.given };
}
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} and ${expected}`);

test('a meta-analysis of calculated effect sizes goes by the method and the level chosen', async () => {
  const usual = await calculate('tests', 'rma', 1);
  const chosen = await calculate('tests', 'rma', 1, { 'maybeOptions.method': 'DL', 'maybeOptions.level': 90 });
  const { rma } = await import('@numero-uno-jpn/rstats/tests');
  const direct = rma(chosen.given[0], { method: 'DL', level: 90 });
  near(chosen.value['ci.lb'], direct['ci.lb']);
  assert.ok(chosen.value['ci.lb'] > usual.value['ci.lb'] + 0.01, 'a 90% interval is narrower');
});

test('the test of a funnel plot goes by the model chosen, for a fitted meta-analysis as for its columns', async () => {
  const [columns, fitted] = [await calculate('tests', 'regtest', 0, { 'maybeOptions.model': 'lm' }), await calculate('tests', 'regtest', 1, { 'maybeOptions.model': 'lm' })];
  assert.equal(fitted.value.model, 'lm');
  near(fitted.value.pval, columns.value.pval);
});

test('a choice that rstats-ui takes for the default is passed', async () => {
  assert.equal((await calculate('mixed', 'glmer', 0, { 'options.link': 'inverse' })).value.link, 'inverse');
  assert.equal((await calculate('mixed', 'glmer', 0)).value.link, 'logit');
  assert.equal((await calculate('descriptive', 'lowess', 0, { 'options.delta': 1 })).given.at(-1).delta, 1);
  assert.notEqual((await calculate('descriptive', 'lowess', 0)).given.at(-1)?.delta, 1);
});

test('the definition of a quantile is a number', async () => {
  const binding = await load('descriptive', 'quantile');
  const definition = formDefinition(manifest('descriptive'), 'quantile', binding.overloads[0].id);
  assert.deepEqual(definition.controls.find(({ path }) => path === 'options.type').options, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const fn of ['quantile', 'IQR']) assert.equal((await calculate('descriptive', fn, 0, { 'options.type': 6 })).given.at(-1).type, 6);
  const saved = { ...createFormState(definition, binding.overloads[0]), values: { 'options.type': '6' } };
  assert.equal(withParts(saved, definition, binding.overloads[0]).values['options.type'], 6);
});

test('a form saved before keeps its calculation; one of now keeps what was chosen', async () => {
  const binding = await load('mixed', 'glmer');
  const [overload] = binding.overloads;
  const definition = formDefinition(manifest('mixed'), 'glmer', overload.id);
  const fresh = createFormState(definition, overload);
  assert.equal(fresh.values['options.link'], undefined);
  const chosen = { ...fresh, values: { ...fresh.values, 'options.link': 'inverse' } };
  assert.equal(withParts(chosen, definition, overload).values['options.link'], 'inverse');
  const { chosenOnly, ...before } = chosen;
  const read = withParts(before, definition, overload);
  assert.ok(!('options.link' in read.values));
  assert.deepEqual(withParts(read, definition, overload), read);
});

test('the weights of the residuals of a Cox model are used as chosen, and as the function does until something is chosen', async () => {
  const binding = await load('tests', 'coxphResiduals');
  const [overload] = binding.overloads;
  const definition = formDefinition(manifest('tests'), 'coxphResiduals', overload.id);
  const control = definition.controls.find(({ path }) => path === 'options.weighted');
  assert.deepEqual([control.widget, control.choices.map(({ value }) => value)], ['select', [true, false]]);
  const fresh = createFormState(definition, overload);
  assert.equal(fresh.values['options.weighted'], undefined);
  const given = async (type, values = {}) => (await calculate('tests', 'coxphResiduals', 0, { 'options.type': type, ...values })).given.at(-1).weighted;
  assert.equal(await given('score', { 'options.weighted': true }), true);
  assert.equal(await given('dfbeta', { 'options.weighted': false }), false);
  for (const type of ['score', 'dfbeta']) assert.equal(await given(type), undefined);
  const { chosenOnly, ...before } = { ...fresh, values: { ...fresh.values, 'options.weighted': true } };
  assert.ok(!('options.weighted' in withParts(before, definition, overload).values), 'a card saved before calculates as it did');
});

test('"partial" is a residual among residuals, and a correlation among correlations', async () => {
  const { choiceNames } = await import('../src/generated/choice-names.js');
  const { optionText } = await import('../src/i18n/options/index.js');
  const control = { path: 'options.type', acceptedValues: ['partial'] };
  const names = (fn) => ['en', 'ja'].map((locale) => choiceNames(control, fn, optionText(locale))[0].label);
  assert.deepEqual(names('coxphResiduals'), ['Partial residuals', '偏残差']);
  assert.deepEqual(names('acf'), ['Partial correlation', '偏相関']);
});

test('the settings of a card saved before are those the form shows of them', async () => {
  const { bindings } = await import('../src/generated/bindings/index.js');
  const { NO_SINGLE_DEFAULT } = await import('../src/generated/saved-forms.js');
  const { withAddedSettings } = await import('../src/services/added-settings.js');
  const { settingsKey } = await import('../src/services/section-options.js');
  const { resolveUiDefinition } = await import('@numero-uno-jpn/rstats-ui');
  for (const [fn, defaults] of [...Object.entries(NO_SINGLE_DEFAULT), ['quantile', {}], ['IQR', {}]]) {
    const binding = bindings.flat().find((item) => item.fn === fn);
    for (const overload of binding.overloads) {
      const theirs = resolveUiDefinition(manifest(binding.area), fn, overload.id).controls;
      for (const [path, value] of Object.entries(defaults)) assert.equal(theirs.find((control) => control.path === path).defaultValue, value, `${fn} ${path}`);
      const definition = formDefinition(manifest(binding.area), fn, overload.id);
      const { chosenOnly, ...fresh } = createFormState(definition, overload);
      const saved = { ...fresh, values: { ...fresh.values, ...defaults, ...(Object.keys(defaults).length ? {} : { 'options.type': '6' }) } };
      const section = `rs:${fn}`;
      const card = withAddedSettings({ generatedForms: { [section]: saved } }, section);
      const shown = withParts(card.generatedForms[section], definition, overload);
      assert.equal(settingsKey(section, { ...card, generatedForms: { [section]: shown } }), settingsKey(section, card), fn);
      for (const path of Object.keys(defaults)) assert.ok(!(path in shown.values), `${fn} ${path}`);
      // Chosen in the form that shows the card, it stays.
      const chosen = { ...shown, values: { ...shown.values, ...defaults } };
      for (const [path, value] of Object.entries(defaults)) assert.equal(withParts(chosen, definition, overload).values[path], value);
    }
  }
});
