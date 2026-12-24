// The cards of "Load example" (data/example-cards.js): every example says what it is, in all the languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { analysisPresets, presetLabel, presetsFor } from '../src/data/analysis-presets.js';
import { chartExampleLabel, chartExamples } from '../src/data/chart-examples.js';
import { exampleCard } from '../src/data/example-cards.js';
import { presetDatasets } from '../src/data/preset-datasets/index.js';
import { bindings } from '../src/generated/bindings/index.js';
import { exampleCardMessages, exampleDataTexts, examplePurposes } from '../src/i18n/example-texts.js';
import { createTranslator } from '../src/i18n/messages.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const generated = bindings.flatMap((binding) => presetsFor('rs:' + binding.fn).filter((preset) => preset.generated));
const inAll = (texts, name) => {
  assert.deepEqual(Object.keys(texts), LOCALES, name);
  for (const locale of LOCALES) assert.ok(texts[locale]?.trim(), `${name} ${locale}`);
};

test('each example of an analysis or a chart says what it looks into, and no text is left over', () => {
  const ids = [...analysisPresets, ...chartExamples].map(({ id }) => id);
  assert.deepEqual(Object.keys(examplePurposes).sort(), [...ids].sort());
  for (const [id, texts] of Object.entries(examplePurposes)) {
    inAll(texts, id);
    // One text put in the place of another language would show twice.
    assert.equal(new Set(Object.values(texts)).size, LOCALES.length, id);
  }
});

test('the data of every example have a name and a description in all the languages', () => {
  for (const preset of [...analysisPresets, ...chartExamples, ...generated].filter(({ data }) => data)) {
    const { sample, builtin, dataset } = preset.data;
    const texts = dataset ? presetDatasets[dataset] : exampleDataTexts[sample ?? builtin];
    assert.ok(texts, preset.id);
    inAll(texts.name, preset.id);
    inAll(texts.description, preset.id);
  }
  inAll(Object.fromEntries(LOCALES.map((locale) => [locale, Object.values(exampleCardMessages[locale]).length === 7 ? 'all' : ''])), 'messages');
});

test('every card has a heading, a description and what the example uses; the cards of one analysis differ', () => {
  for (const locale of LOCALES) {
    const t = createTranslator(locale);
    const seen = new Map();
    for (const preset of [...analysisPresets, ...generated]) {
      const card = exampleCard(preset, presetLabel(preset, t, locale), locale);
      assert.ok(card.title && card.description && (card.uses?.text || card.description === exampleCardMessages[locale].asIs), `${preset.id} ${locale}`);
      const key = [preset.section, card.title, card.uses?.text].join('|');
      assert.ok(!seen.has(key), `${preset.id} looks like ${seen.get(key)} (${locale})`);
      seen.set(key, preset.id);
    }
    for (const example of chartExamples) assert.ok(exampleCard(example, chartExampleLabel(example, t, locale), locale).title, example.id);
  }
});
