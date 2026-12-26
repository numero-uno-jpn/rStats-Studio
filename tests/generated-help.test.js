// The (i) of the generated forms (docs/UI_SPECIFICATION.ja.md §61): no code words, nothing that only repeats the label. Studio's
// own texts cover every setting, in every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createUiLocalizationCatalog, createUiTranslator } from '@numero-uno-jpn/rstats-ui';
import { areaGroupsOf } from './helpers/size-functions.js';
import { bindings } from '../src/generated/bindings/index.js';
import { choiceNames } from '../src/generated/choice-names.js';
import { formDefinition } from '../src/generated/definition.js';
import { controlKind } from '../src/generated/form-state.js';
import { helpOf, withChoiceNames } from '../src/generated/help.js';
import { shownControl } from '../src/generated/typed-control.js';
import { GENERATED_HELP, generatedHelpOf, helpText, loadGeneratedHelp } from '../src/i18n/options/generated-help.js';
import { OPTION_LOCALES, optionText } from '../src/i18n/options/index.js';
import { loadRStats } from '../src/services/rstats.js';

const root = new URL('../node_modules/@numero-uno-jpn/rstats-ui/', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const kept = {};
const once = (key, make) => (kept[key] ??= make());
/** Every setting that is filled in, as the form shows it. */
function fields(locale) {
  const O = optionText(locale);
  const found = new Map();
  for (const { fn, area, overloads } of bindings) for (const overload of overloads) {
    const manifest = once(area, () => read(`metadata/${area}.json`));
    const translate = once(locale + area, () => createUiTranslator(createUiLocalizationCatalog(read(`locales/${locale}/${area}.json`), read(`locales/${locale}/renderer.json`)), locale));
    for (const control of formDefinition(manifest, fn, overload.id, translate).controls) {
      if (control.widget === 'group' || overload.hidden?.includes(control.path) || controlKind(control, overload) !== 'form' || (control.requiresAdapter && control.widget !== 'record-input')) continue;
      const shown = shownControl(control, fn);
      const choices = shown.words ?? shown.choices ? choiceNames({ ...shown, choices: shown.words ?? shown.choices }, fn, O) : [];
      found.set(`${fn}.${shown.path.split('.').at(-1)}`, { fn, control: shown, choices });
    }
  }
  return found;
}
const forms = { en: fields('en'), ja: fields('ja') };
const sizes = areaGroupsOf();

test('the texts: each setting once, English and Japanese, short, and without words of the code', () => {
  const seen = new Set();
  for (const { of, what, tip, choices = {} } of GENERATED_HELP) {
    for (const field of of) { assert.ok(!seen.has(field), field); seen.add(field); }
    for (const texts of [what, ...(tip ? [tip] : []), ...Object.values(choices)]) {
      assert.ok(texts.length === 2 || texts.length === OPTION_LOCALES.length, of[0]);
      for (const text of texts) {
        assert.ok(text.trim(), of[0]);
        // A field that takes its two answers only as [true, false] has to show how they are typed.
        assert.doesNotMatch(text.replace(/\[true, (true|false)\]/g, ''), /`|R の|を参照|\bnull\b(?! hypothesis)|undefined|\btrue\b(?! (value|mean|effect|curve|difference|positive|negative|proportion|parameter|rate|model|size|density))|\bfalse\b(?! (positive|negative|alarm|discover))|rStats/, `${of[0]}: ${text}`);
        assert.ok(text.length <= 330, `${of[0]}: ${text.length}`);
      }
    }
  }
});

test('the links and all settings of sample size and power are explained, with every choice that is offered', () => {
  const missing = [];
  for (const [field, { fn, choices }] of forms.ja) {
    const isLink = /^link/.test(field.split('.')[1]) && choices.length;
    if (!isLink && !sizes.has(fn)) continue;
    const entry = generatedHelpOf(field);
    if (!entry) { missing.push(field); continue; }
    const words = choices.filter(({ value, label }) => String(value) !== label);
    for (const { value } of words) if (!entry.choices?.[value]) missing.push(`${field}: ${value}`);
    for (const value of Object.keys(entry.choices ?? {})) assert.ok(choices.some((choice) => choice.value === value), `${field} has no ${value}`);
  }
  assert.deepEqual(missing, []);
});

test('a value chosen under "What to find" has no field, so its text never says to leave it empty', () => {
  for (const { fn, overloads } of bindings) for (const path of overloads.flatMap(({ solves = [] }) => solves.flat())) {
    for (const text of generatedHelpOf(`${fn}.${path.split('.').at(-1)}`).what) assert.doesNotMatch(text, /empty|空欄/, `${fn} ${path}`);
  }
});

test('no (i) only repeats the name of its field, or gives a code word as the explanation of a choice', () => {
  const rest = [];
  for (const locale of ['en', 'ja']) for (const [field, { fn, control, choices }] of forms[locale]) {
    const help = helpOf(control, fn, locale, choices);
    assert.notEqual(help.what.replace(/(です)?[。.]$/u, ''), control.label, `${locale} ${field}`);
    for (const { value, note } of help.choices) assert.notEqual(note, String(value), `${locale} ${field}`);
    if (locale === 'ja' && !help.own) rest.push(field);
  }
  assert.deepEqual(rest, [], 'settings without a text of their own');
});

test('rstats-ui’s text calls the choices as the field does', () => {
  const choices = [{ value: 'two.sided', label: '両側' }, { value: 'less', label: '小さい方だけ' }];
  assert.equal(withChoiceNames('`"two.sided"` (既定) または "less" です。', choices, 'ja'), '「両側」 (既定) または 「小さい方だけ」 です。');
  const shown = helpOf({ path: 'options.sigLevel', label: 'Significance level', help: 'The significance level.' }, 'someFunction', 'en');
  assert.deepEqual([shown.what, shown.choices, shown.own], ['', [], false]);
});

test('the sizes called small, medium and large are those of the calculation engine', async () => {
  const { core } = await loadRStats();
  for (const [field, name] of Object.entries({ 'pwrTTest.d': 't', 'pwrAnovaTest.f': 'anov', 'pwrF2Test.f2': 'f2', 'pwrChisqTest.w': 'chisq', 'pwr2pTest.h': 'p', 'pwrRTest.r': 'r' })) {
    for (const [size, texts] of Object.entries(generatedHelpOf(field).choices)) for (const text of texts) assert.equal(parseFloat(text), core.cohenES(name, size).effectSize, `${field} ${size}`);
  }
});

test('every text of Studio’s own is there in every language', async () => {
  const texts = GENERATED_HELP.flatMap(({ what, tip, choices = {} }) => [what, tip, ...Object.values(choices)]).filter(Boolean);
  for (const locale of OPTION_LOCALES) {
    await loadGeneratedHelp(locale);
    const missing = texts.filter((pair) => !helpText(pair, locale)).map(([english]) => english);
    assert.deepEqual([locale, [...new Set(missing)]], [locale, []]);
  }
});
