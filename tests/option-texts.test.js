import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { CHART_KIND_FIELDS } from '../src/charts/chart-kinds.js';
import { APPEARANCE_OPTIONS, DRAWING_OPTIONS } from '../src/charts/chart-options.js';
import { PAIRS_DRAWING_OPTIONS } from '../src/charts/pairs-options.js';
import { MODEL_TEXTS } from '../src/i18n/model-content.js';
import { EFFECT_TEXTS } from '../src/i18n/model-effects.js';
import { CHART_OPTION_NOTES, chartOptionNote } from '../src/i18n/chart-option-notes.js';
import { createTranslator } from '../src/i18n/messages.js';
import common from '../src/i18n/options/common.js';
import { OPTION_LOCALES, OPTION_TEXT_FILES, OPTION_TEXTS, optionText } from '../src/i18n/options/index.js';
import { readOrders, shownOrder, withOrder, writeOrders } from '../src/services/factor-orders.js';
import { joinNumbers, readNumbers } from '../src/services/number-list.js';

const forms = fs.readdirSync('src/analyses', { recursive: true }).map((file) => path.join('src/analyses', String(file))).filter((file) => file.endsWith('.vue'));
const FIELD = /<(ChoiceField|NumberField|NumberListField|CheckField|TextField|ColumnField|FormulaField|FactorOrderField)\b((?:"[^"]*"|[^">])*)>/g;

test('the words of the settings exist in the 8 languages, once', () => {
  const seen = new Map();
  for (const [file, rows] of Object.entries(OPTION_TEXT_FILES)) {
    for (const [key, words] of Object.entries(rows)) {
      assert.equal(words.length, OPTION_LOCALES.length, `${file}: ${key}`);
      assert.ok(words.every((word) => typeof word === 'string' && word.trim()), `${file}: ${key} is empty in a language`);
      assert.ok(!seen.has(key) && !(key in common.en), `${key} is in ${file} and in ${seen.get(key) ?? 'common'}`);
      seen.set(key, file);
    }
  }
  for (const locale of OPTION_LOCALES) assert.deepEqual(Object.keys(common[locale]).sort(), Object.keys(common.en).sort(), locale);
  const places = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const key of Object.keys(OPTION_TEXTS.en)) {
    for (const locale of OPTION_LOCALES) assert.equal(places(OPTION_TEXTS[locale][key]), places(OPTION_TEXTS.en[key]), `${locale} ${key}`);
  }
  assert.equal(optionText('ja')('number.range', { min: 0, max: 1 }), '0 から 1 までの数を入れてください。');
});

test('every setting of the dedicated screens is a field component with an explanation', () => {
  const problems = [];
  const t = createTranslator('en');
  for (const file of forms) {
    const source = fs.readFileSync(file, 'utf8');
    if (/<(select|option|input|textarea)\b/.test(source)) problems.push(`${file}: a plain control`);
    for (const [, tag, rest] of source.matchAll(FIELD)) {
      const given = Object.fromEntries([...rest.matchAll(/([:@\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
      const { id, name, label, help, set } = given;
      if (label && t(label) === label && !/^[A-Z]/.test(label)) problems.push(`${file}: ${tag} ${id}: no words for the label ${label}`);
      if (!given[':help'] && !OPTION_TEXTS.en[`field.${help || name}`]) problems.push(`${file}: ${tag} ${id}: no field.${help || name}`);
      const values = /^\[[^\]{}]*\]$/.test(given[':values'] ?? '') ? given[':values'] : '';
      for (const [, value] of values.matchAll(/'([^']*)'/g)) {
        if (!OPTION_TEXTS.en[`choice.${set || name}.${value}`]) problems.push(`${file}: ${id}: no choice.${set || name}.${value}`);
      }
      // Three or more choices: what to do when unsure.
      if (values.split(',').length > 2 && !given[':help'] && !OPTION_TEXTS.en[`field.${help || name}.tip`]) problems.push(`${file}: ${id}: no field.${help || name}.tip`);
    }
  }
  assert.deepEqual(problems, []);
});

test('lists of numbers are read as typed or pasted, and kept as text', () => {
  assert.deepEqual(readNumbers('[-3, 3]').numbers, [-3, 3]);
  assert.deepEqual(readNumbers('0.5\t0.25\n0.25').numbers, [0.5, 0.25, 0.25]);
  assert.deepEqual(readNumbers('１、２').numbers, [1, 2]);
  assert.deepEqual(readNumbers('1, x').bad, ['x']);
  assert.deepEqual(readNumbers('').numbers, []);
  assert.equal(joinNumbers(['1', '2']), '1, 2');
  assert.equal(joinNumbers(['1', ''], true), '[1, null]');
  assert.deepEqual(readNumbers('[1, null]'), { parts: ['1', ''], numbers: [1], bad: [] });
});

test('the order of the categories is kept only where it differs from the data', () => {
  const own = ['Control', 'Low', 'High'];
  let orders = readOrders('', 'json');
  orders = withOrder(orders, 'v2', ['Low', 'Control', 'High'], own);
  assert.equal(writeOrders(orders, 'json'), '{"v2":["Low","Control","High"]}');
  assert.equal(writeOrders(withOrder(orders, 'v2', own, own), 'json'), '');
  assert.equal(readOrders('{"v2":', 'json'), null);
  assert.deepEqual(readOrders({ group: 'b, a', other: '' }, 'list'), { group: ['b', 'a'] });
  assert.deepEqual(writeOrders({ group: ['b', 'a'] }, 'list'), { group: ['b', 'a'] });
  assert.deepEqual(shownOrder(['High', 'Gone'], own), ['High', 'Control', 'Low']);
});

test('no shared text is written twice for a language (the later one would silently win)', () => {
  const twice = [];
  let seen = new Set();
  for (const line of fs.readFileSync(new URL('../src/i18n/options/common.js', import.meta.url), 'utf8').split('\n')) {
    if (/^\s*'?[a-z]{2}(-BR)?'?: \{/.test(line)) seen = new Set();
    for (const [, key] of line.matchAll(/'([a-zA-Z0-9.]+\.[a-zA-Z0-9.]+)': ?['"]/g)) {
      if (seen.has(key)) twice.push(key);
      seen.add(key);
    }
  }
  assert.deepEqual(twice, []);
});

test('the notes of the chart settings belong to a setting, in every language', () => {
  const fields = [...DRAWING_OPTIONS, ...APPEARANCE_OPTIONS, ...CHART_KIND_FIELDS, ...PAIRS_DRAWING_OPTIONS];
  for (const [key, words] of Object.entries(CHART_OPTION_NOTES)) {
    const [name, choice] = [key.split('.')[0], key.split('.').slice(1).join('.')];
    assert.ok(fields.some((field) => [field.key, field.label].includes(name) && (!choice || field.choices?.includes(choice))), key);
    assert.ok(words.length === OPTION_LOCALES.length && words.every((word) => word.trim()), key);
  }
  assert.match(chartOptionNote({ type: 'select', key: 'summaryInterval', label: 'summaryInterval' }, 'se', 'ja'), /標準誤差/);
  assert.equal(chartOptionNote({ type: 'checkbox', key: 'notch', label: 'notch' }, false, 'en'), '');
});

test('the texts of the models are there in every language, with the same places to fill', () => {
  const places = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort().join();
  for (const [key, words] of [...Object.entries(MODEL_TEXTS), ...Object.entries(EFFECT_TEXTS)]) {
    assert.equal(words.length, OPTION_LOCALES.length, key);
    // The words between two fields: a language that needs none has an empty text.
    if (!/^product\.(between|after)$/.test(key)) assert.ok(words.every((word) => word.trim()), key);
    for (const word of words) assert.ok([places(words[0]), places(words[1])].includes(places(word)), `${key}: ${word}`);
  }
});
