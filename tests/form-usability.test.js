// What can be told by a program about whether a generated form can be used (docs/FORM_REVIEW.md, UI specification §48), for
// every form there is and every one added later.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createUiLocalizationCatalog, createUiTranslator, resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { bindings } from '../src/generated/bindings/index.js';
import { controlsInSight, formDefinition, withParts } from '../src/generated/definition.js';
import { LEFT_OUT_FIELDS } from '../src/generated/left-out-fields.js';
import { inOrder, tiersOf } from '../src/generated/field-tiers.js';
import { controlKind, createFormState, overloadBinding, overloadKey, resolveCall } from '../src/generated/form-state.js';
import { shownControl } from '../src/generated/typed-control.js';

const read = (path) => JSON.parse(readFileSync(new URL('../node_modules/@numero-uno-jpn/rstats-ui/' + path, import.meta.url), 'utf8'));
const manifests = {};
const manifestOf = (area) => (manifests[area] ??= read(`metadata/${area}.json`));
const translators = {};
const translatorOf = (locale, area) => (translators[locale + area] ??= createUiTranslator(createUiLocalizationCatalog(read(`locales/${locale}/${area}.json`), read(`locales/${locale}/renderer.json`)), locale));

/** Every form as it opens: { name, binding, overload, definition, state, tiers }. */
const forms = (locale) => bindings.flatMap((binding) => binding.overloads.map((overload) => {
  const definition = formDefinition(manifestOf(binding.area), binding.fn, overload.id, translatorOf(locale, binding.area));
  const state = createFormState(definition, overload);
  const kindOf = (control) => controlKind(control, overload);
  const fields = controlsInSight(definition, state.values)
    .filter((control) => control.widget !== 'group' && !overload.hidden?.includes(control.path) && !['data', 'formula', 'levels'].includes(kindOf(control)))
    .filter((control) => !control.requiresAdapter || kindOf(control) !== 'form' || control.widget === 'record-input')
    .map((control) => (kindOf(control) === 'form' ? shownControl(control, binding.fn) : control))
    .map((control) => (control.neededInPart ? { ...control, required: false } : control));
  return { name: `${binding.fn} ${overloadKey(overload)}`, binding, overload, definition, state, kindOf, tiers: tiersOf(inOrder(fields, kindOf), overload, (control) => kindOf(control) !== 'form') };
}));
const inEnglish = forms('en');
const inJapanese = forms('ja');

test('no two fields shown together have the same name, in any language', () => {
  const same = ['en', 'ja', 'zh-Hans', 'ko', 'es', 'de', 'fr', 'pt-BR'].flatMap((locale) => forms(locale).flatMap(({ name, overload, definition, state }) => {
    const names = controlsInSight(definition, state.values).filter((control) => control.widget !== 'group' && !overload.hidden?.includes(control.path)).map((control) => control.label);
    return names.filter((label, i) => names.indexOf(label) !== i).map((label) => `${locale} ${name}: ${label}`);
  }));
  assert.deepEqual(same, []);
});

test('the names Studio gives to fields are in the language of the form', () => {
  const nameIn = (locale) => forms(locale).find(({ binding }) => binding.fn === 'metabin').definition.controls.find((control) => control.path === 'options.methodRandomCi').label;
  assert.deepEqual(['zh-Hans', 'ko', 'pt-BR'].map(nameIn), ['随机效应置信区间的计算方法', '랜덤효과 신뢰구간의 계산 방법', 'Método do intervalo de efeitos aleatórios']);
});

test('no field for what another says too, or for what changes nothing', () => {
  for (const [fn, paths] of Object.entries(LEFT_OUT_FIELDS)) {
    const own = inEnglish.filter(({ binding }) => binding.fn === fn);
    for (const path of paths) {
      assert.ok(own.some(({ binding, overload }) => resolveUiDefinition(manifestOf(binding.area), fn, overload.id).controls.some((control) => control.path === path)), `${fn} has no ${path}`);
      assert.ok(!own.some(({ definition }) => definition.controls.some((control) => control.path === path)), `${fn}: ${path}`);
    }
  }
  assert.ok(!inEnglish.some(({ definition }) => ['options.alpha', 'options.confLevel'].every((path) => definition.controls.some((control) => control.path === path))));
});

test('an example fills only fields the form has: nothing of it is left out without a word', () => {
  const lost = inEnglish.flatMap(({ name, overload, definition }) => {
    const paths = new Set(definition.controls.map((control) => control.path));
    return [...Object.keys(overload.example?.values ?? {}), ...Object.keys(overload.example?.columns ?? {})].filter((path) => !paths.has(path)).map((path) => `${name}: ${path}`);
  });
  assert.deepEqual(lost, []);
});

test('what must be filled in is in sight when a form opens, before the settings', () => {
  const problems = [];
  for (const { name, overload, tiers, kindOf } of inEnglish) {
    for (const control of [...tiers.more, ...tiers.tuning]) if (control.required) problems.push(`${name}: ${control.path} is folded`);
    const firstSetting = tiers.basic.findIndex((control) => !control.required && kindOf(control) === 'form');
    const lastArgument = tiers.basic.findLastIndex((control) => control.required && !control.path.includes('.'));
    if (firstSetting >= 0 && lastArgument > firstSetting) problems.push(`${name}: ${tiers.basic[lastArgument].path} comes after a setting`);
    if (!tiers.basic.length && !overload.formula && tiers.more.length + tiers.tuning.length) problems.push(`${name}: nothing in sight`);
  }
  assert.deepEqual(problems, []);
});

test('no form asks for a piece of program, or for so much at once that the question is lost', () => {
  const problems = [];
  for (const { name, tiers } of inEnglish) {
    for (const control of tiers.basic) if (['composite-input', 'object-editor'].includes(control.widget)) problems.push(`${name}: ${control.path} is a ${control.widget}`);
    if (tiers.basic.length > 14) problems.push(`${name}: ${tiers.basic.length} fields in sight`);
  }
  assert.deepEqual(problems, []);
});

test('every field has a name of its own in its form, and no name is that of a function', () => {
  const functions = new Set(bindings.map((binding) => binding.fn).filter((fn) => /[a-z][A-Z.]/.test(fn)));
  const problems = [];
  for (const { name, tiers } of [...inEnglish, ...inJapanese]) {
    const seen = new Map();
    for (const control of Object.values(tiers).flat()) {
      if (!control.label?.trim()) problems.push(`${name}: ${control.path} has no name`);
      if (seen.has(control.label)) problems.push(`${name}: ${seen.get(control.label)} and ${control.path} are both “${control.label}”`);
      seen.set(control.label, control.path);
      for (const word of control.label?.match(/[A-Za-z][\w.]*\w/g) ?? []) if (functions.has(word)) problems.push(`${name}: “${control.label}” names a function`);
    }
  }
  assert.deepEqual(problems, []);
});

test('a form saved before settings had fields of their own is shown and calculated as it was', () => {
  const { definition, overload } = inEnglish.find(({ name }) => name === 'pexp sig-01');
  const saved = { overloadId: 'sig-01', values: { q: [1, 2], options: { rate: 2, lowerTail: false } }, slots: {}, formula: null, levels: {} };
  const shown = withParts(saved, definition, overload);
  assert.deepEqual(shown.values, { q: [1, 2], 'options.rate': 2, 'options.lowerTail': false });
  assert.deepEqual(saved.values.options, { rate: 2, lowerTail: false });

  // The method of pAdjust was the whole setting.
  const adjust = inEnglish.find(({ name }) => name === 'pAdjust sig-01');
  assert.deepEqual(withParts({ overloadId: 'sig-01', values: { options: 'BH' }, slots: {}, formula: null, levels: {} }, adjust.definition, adjust.overload).values, { 'options.method': 'BH' });

  const partial = inEnglish.find(({ name }) => name === 'partialR sig-01');
  const old = { overloadId: 'sig-01', values: { x: { columns: ['a', 'b', 'c'] }, i: 0, j: 2 }, slots: {}, formula: null, levels: {} };
  const now = withParts(old, partial.definition, partial.overload);
  assert.deepEqual([now.values.i, now.values.j], [{ column: 'a' }, { column: 'c' }]);
  const variables = ['a', 'b', 'c'].map((id) => ({ id, name: id.toUpperCase(), type: 'number', role: 'continuous' }));
  const dataset = { variables, rows: [{ A: 1, B: 2, C: 3 }, { A: 2, B: 5, C: 1 }, { A: 4, B: 3, C: 2 }] };
  const call = (state) => resolveCall({ definition: partial.definition, overload: partial.overload, state, dataset });
  for (const state of [old, now]) assert.deepEqual([call(state).values.i, call(state).values.j], [0, 2]);
  // The number follows the column when another one is taken out before it, and a column no longer among them is reported.
  assert.equal(call({ ...now, values: { ...now.values, x: { columns: ['b', 'a', 'c'] } } }).values.i, 1);
  assert.equal(call({ ...now, values: { ...now.values, x: { columns: ['b', 'c'] } } }).problems[0].code, 'columnMissing');
});

test('a column saved by its name, and a form that was one of two alike, are read as before', () => {
  const { definition, overload, binding } = inEnglish.find(({ name }) => name === 'emtrends sig-01');
  const saved = { overloadId: 'sig-03', values: { specs: { columns: ['id g'] }, 'options.var': 'time' }, slots: {}, formula: null, levels: {} };
  assert.equal(overloadBinding(binding, 'sig-03'), overload);
  const variables = [{ id: 'id g', name: 'g', type: 'text', role: 'nominal' }, { id: 'id t', name: 'time', type: 'number', role: 'continuous' }];
  const dataset = { variables, rows: [{ g: 'a', time: 1 }, { g: 'b', time: 2 }] };
  const shown = withParts(saved, definition, overload, variables);
  assert.equal(shown.overloadId, 'sig-01');
  assert.deepEqual(shown.values['options.var'], { column: 'id t' });
  const given = (state) => resolveCall({ definition, overload, state, dataset }).values['options.var'];
  assert.equal(given(shown), 'time');
  assert.equal(given(saved), 'time');
  // A name that no column has is not dropped without a word.
  const lost = withParts({ ...saved, values: { ...saved.values, 'options.var': 'dose' } }, definition, overload, variables);
  assert.equal(given(lost), 'dose');
});
