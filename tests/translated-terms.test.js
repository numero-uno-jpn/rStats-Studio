// Two things a translation can get wrong without looking wrong (docs/UI_SPECIFICATION.ja.md §98): the risk ratio under the name
// of the hazard ratio, and a decimal point in a language that writes a comma. The numbers in the help of the generated forms are
// in generated-help.test.js, which knows the fields that take only the point.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createTranslator } from '../src/i18n/messages.js';
import { RESULT_TABLE_TEXTS } from '../src/i18n/result-tables.js';

const LOCALES = ['en', 'ja', 'zh', 'ko', 'es', 'de', 'fr', 'pt-BR'];
const found = [];
const isObject = (item) => item !== null && typeof item === 'object';
/** The texts of eight objects of the same shape, one for each language. */
function sideBySide(where, items) {
  if (typeof items[0] === 'string') found.push([where, items.map((text) => (typeof text === 'string' ? text : ''))]);
  else if (isObject(items[0])) for (const key of Object.keys(items[0])) sideBySide(`${where} ${key}`, items.map((item) => item?.[key]));
}
/** Lists of eight texts, and objects with a part for each language. */
function walk(where, item, depth = 0) {
  if (!isObject(item) || depth > 7) return;
  if (Array.isArray(item) && item.length === 8 && item.every((text) => typeof text === 'string')) found.push([where, item]);
  else if (LOCALES.every((locale) => locale in item)) sideBySide(where, LOCALES.map((locale) => item[locale]));
  else for (const [key, inner] of Object.entries(item)) walk(`${where} ${key}`, inner, depth + 1);
}
for (const folder of ['', 'help/', 'test-wizard/', 'options/']) {
  const files = readdirSync(new URL(`../src/i18n/${folder}`, import.meta.url)).filter((name) => name.endsWith('.js'));
  for (const file of files) walk(folder + file, await import(`../src/i18n/${folder}${file}`));
}
// The texts of messages.js are behind its translator: every name in the file is asked for.
const translators = LOCALES.map((locale) => createTranslator(locale));
const names = new Set(readFileSync(new URL('../src/i18n/messages.js', import.meta.url), 'utf8').match(/[A-Za-z]\w*(?=: ?['"`])/g));
for (const name of names) if (translators[0](name) !== name) found.push([`messages.js ${name}`, translators.map((t) => String(t(name)))]);
const json = (path) => JSON.parse(readFileSync(new URL(`../src/data/${path}.json`, import.meta.url), 'utf8'));
sideBySide('guides', LOCALES.map((locale) => json(`beginner-guides/locales/${locale === 'zh' ? 'zh-CN' : locale}`)));
sideBySide('references', LOCALES.map((locale) => json(`references/notes/${locale}`)));
const written = found.length;
const others = await Promise.all(LOCALES.slice(2).map(async (locale) => (await import(`../src/i18n/options/generated-help/translations/${locale}.js`)).default));
for (const english of Object.keys(others[0])) found.push([`generated help: ${english}`, [english, '', ...others.map((help) => help[english] ?? '')]]);
const of = (list, locale) => list[LOCALES.indexOf(locale)];

test('the texts of every kind of file are found', () => {
  for (const start of ['help/analysis.js', 'messages.js', 'result-tables.js', 'test-wizard/', 'options/', 'guides', 'references', 'generated help']) assert.ok(found.some(([where]) => where.startsWith(start)), start);
});

test('the risk ratio is not called by the name of the hazard ratio', () => {
  // „Risikoverhältnis“ is the word of the engine for the risk ratio (rStats.js 1.52.3).
  const hazardRatio = {
    ja: /ハザード比/, zh: /风险比|风险率比/, ko: /위험비|위험도비/, es: /raz[oó]n(es)? (y diferencia )?de(l)? riesgos?/i, de: /hazard/i,
    fr: /rapports? de risques?|hazard/i, 'pt-BR': /raz(ão|ões) (e diferença )?de riscos?|hazard/i,
  };
  const risk = found.filter(([, [english]]) => /risk ratio|ratio of risks/i.test(english) && !/hazard/i.test(english));
  assert.ok(risk.length > 40, String(risk.length));
  const wrong = risk.flatMap(([where, list]) => Object.entries(hazardRatio).filter(([locale, name]) => name.test(of(list, locale))).map(([locale]) => `${where} (${locale}): ${of(list, locale)}`));
  assert.deepEqual(wrong, []);
  const { psHazardRatio, psRiskRatio, riskRatio } = RESULT_TABLE_TEXTS;
  psHazardRatio.forEach((name, i) => { for (const other of [psRiskRatio[i], riskRatio[i]]) assert.notEqual(other.toLowerCase(), name.toLowerCase()); });
});

test('the hazard ratio is one of instantaneous risks in Spanish, French and Portuguese', () => {
  // Without the word it reads as the risk ratio.
  const short = { es: /raz(ón|ones) de riesgos?\b(?! instantáneos)/i, fr: /rapports? des? risques?\b(?! instantanés)/i, 'pt-BR': /raz(ão|ões) de riscos?\b(?! instantâneos)/i };
  const wrong = found.flatMap(([where, list]) => Object.entries(short).filter(([locale, name]) => name.test(of(list, locale))).map(([locale]) => `${where} (${locale}): ${of(list, locale)}`));
  assert.deepEqual(wrong, []);
  assert.deepEqual(['es', 'fr', 'pt-BR'].map((locale) => of(RESULT_TABLE_TEXTS.psHazardRatio, locale)), ['Razón de riesgos instantáneos', 'Rapport de risques instantanés', 'Razão de riscos instantâneos']);
});

test('the Chinese terms are those of the engine, whose help and references stand beside them', () => {
  // The odds ratio, the risk ratio and the link function by the names used before.
  const wrong = found.filter(([, list]) => /优势比|相对风险|链接函数|累积链接/.test(of(list, 'zh'))).map(([where, list]) => `${where}: ${of(list, 'zh')}`);
  assert.deepEqual(wrong, []);
  const { psRiskRatio, riskRatio } = RESULT_TABLE_TEXTS;
  for (const list of [psRiskRatio, riskRatio]) assert.match(of(list, 'zh'), /相对危险度/);
});

// Numbers that are shown as they are typed or stand in a file, and versions.
const AS_TYPED = /\[|\d\.\d+, ?\d+(\.\d+)?, ?\d/;
const KEPT = /schemaVersion|manual_?\w*2026|parseNote|aboutMessages icons|codesHelp|decimal\.comma|paste\.means\.hint|sampleKind|spectrumKernelCoefficients/;

test('numbers in sentences have the decimal sign of the language, and a space before % in German and French', () => {
  const point = /(?<![\w.,])\d+\.\d+(?!\.\d|\w)/g;
  const left = [];
  for (const [where, list] of found.slice(0, written)) {
    if (AS_TYPED.test(list[0]) || KEPT.test(where)) continue;
    const numbers = list[0].match(point) ?? [];
    for (const locale of ['es', 'de', 'fr', 'pt-BR']) if ((of(list, locale).match(point) ?? []).some((number) => numbers.includes(number))) left.push(`${where} (${locale}): ${of(list, locale)}`);
  }
  assert.deepEqual(left, []);
  for (const [where, list] of found) for (const locale of ['de', 'fr']) assert.doesNotMatch(of(list, locale), /[\d}]%/, `${where} (${locale})`);
});
