import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createUiLocalizationCatalog, createUiTranslator } from '@numero-uno-jpn/rstats-ui';
import { formDefinition } from '../src/generated/definition.js';
import { bindings } from '../src/generated/bindings/index.js';
import { choiceNames } from '../src/generated/choice-names.js';
import { readTyped } from '../src/generated/typed-values.js';
import { controlKind } from '../src/generated/form-state.js';
import { shownControl } from '../src/generated/typed-control.js';
import { OPTION_TEXT_FILES, optionText } from '../src/i18n/options/index.js';

const read = (path) => JSON.parse(readFileSync(new URL('../node_modules/@numero-uno-jpn/rstats-ui/' + path, import.meta.url), 'utf8'));
const areas = new Map(); // the files of an area are large, and many functions share them
function areaOf(area) {
  if (!areas.has(area)) areas.set(area, { manifest: read(`metadata/${area}.json`), translator: createUiTranslator(createUiLocalizationCatalog(read(`locales/en/${area}.json`), read('locales/en/renderer.json'), read(`locales/ja/${area}.json`), read('locales/ja/renderer.json')), 'ja') });
  return areas.get(area);
}
const O = optionText('ja');
// Names used as they are: abbreviations and numbered definitions that the setting's own explanation spells out.
const AS_IS = new Set(['AIC', 'AICc', 'BIC', 'BIC 3.4.12', 'HC0', 'HC1', 'HC2', 'HC3', 'HC4', 'HC4m', 'HC5', 'Deming', 'Z(alpha)', 'Z(t_alpha)',
  'Lloyd', 'Forgy', 'MacQueen', 'Wichmann-Hill', 'Marsaglia-Multicarry', 'Super-Duper', 'Knuth-TAOCP', 'Knuth-TAOCP-2002', 'Box-Muller', 'Kinderman-Ramage']);
const NUMBERED = new Set(['IQR.type', 'quantile.type', 'kurtosis.type', 'skewness.type', 'timeROCAucCurve.fp', 'timeROCAucDiff.fp', 'ar.varMethod', 'grubbsTest.type', 'ckmeans.method']);

test('the choices of the generated forms have names, not only the code words of R', () => {
  const missing = new Set();
  const used = new Set();
  const spy = (key) => { const words = O(key); if (words) used.add(key); return words; };
  for (const binding of bindings) {
    const { manifest, translator } = areaOf(binding.area);
    for (const overload of binding.overloads) {
      const walk = (controls) => controls.forEach((given) => {
        const shown = shownControl(given, binding.fn);
        const control = shown.words ? { ...shown, widget: 'select', choices: shown.words } : shown;
        if (control.widget === 'group') { walk(control.children ?? control.controls ?? []); return; }
        if (control.widget !== 'select' || controlKind(control, overload) !== 'form' || overload.hidden?.includes(control.path)) return;
        const setting = `${binding.fn}.${control.path.split('.').at(-1)}`;
        const choices = choiceNames(control, binding.fn, spy);
        assert.ok(choices.length, setting);
        for (const { value, label } of choices) if (label === String(value) && !AS_IS.has(label) && !NUMBERED.has(setting)) missing.add(`${setting}=${value}`);
      });
      walk(formDefinition(manifest, binding.fn, overload.id, translator).controls);
    }
  }
  assert.deepEqual([...missing], []);
  assert.deepEqual(Object.keys(OPTION_TEXT_FILES.generated).filter((key) => key.startsWith('choice.') && !used.has(key)), [], 'words that no form uses');
});

test('another spelling of a choice is listed only while it is the saved value', () => {
  const control = { path: 'options.alternative', choices: ['two.sided', 'less', 'greater', 'two', 'l', 'g'].map((value) => ({ value })) };
  assert.deepEqual(choiceNames(control, 'zTest', O).map((choice) => choice.value), ['two.sided', 'less', 'greater']);
  assert.deepEqual(choiceNames(control, 'zTest', O, 'l').map((choice) => choice.value), ['two.sided', 'less', 'greater', 'l']);
});

test('a form offers only the choices that work with the data it takes, and the saved one', () => {
  const control = { path: 'options.type', offered: ['p', 'c'], choices: ['p', 'c', 'R'].map((value) => ({ value })) };
  assert.deepEqual(choiceNames(control, 'qcc', O).map((choice) => choice.value), ['p', 'c']);
  assert.deepEqual(choiceNames(control, 'qcc', O, 'R').map((choice) => choice.value), ['p', 'c', 'R']);
  for (const { fn, area, overloads } of bindings) for (const { id, offered = {} } of overloads) for (const [path, words] of Object.entries(offered)) {
    const { manifest, translator } = areaOf(area);
    const shown = shownControl(formDefinition(manifest, fn, id, translator).controls.find((item) => item.path === path), fn);
    const known = (shown.words ?? shown.choices).map((choice) => String(choice.value));
    assert.deepEqual(words.filter((word) => !known.includes(word)), [], `${fn} ${path}`);
  }
});

test('typed arguments: JSON, pasted numbers, and names', () => {
  assert.deepEqual(readTyped('[1, 2]', 'union-input'), [1, 2]);
  assert.deepEqual(readTyped('1, 2 3;4', 'union-input'), [1, 2, 3, 4]);
  assert.deepEqual(readTyped('0.5', 'numeric-vector-input'), 0.5);
  assert.deepEqual(readTyped('1, 0, 0', 'tuple-input'), [1, 0, 0]);
  assert.deepEqual(readTyped('a, b', 'array-input'), ['a', 'b']);
  assert.equal(readTyped('two words', 'union-input'), 'two words');
  assert.equal(readTyped('[1, 2', 'array-input'), '[1, 2'); // the field says that the brackets do not match
  assert.equal(readTyped('  ', 'text-input'), undefined);
});
