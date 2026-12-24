// The "Analysis" dialog: every analysis has one place, every heading a name, and the search finds by name, term and
// description (docs/UI_SPECIFICATION.ja.md §38).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AREAS, COMMON, COMMON_SECTIONS, PLACES, SAME_AS, sectionsIn } from '../src/data/analysis-areas.js';
import { analysisCatalogue } from '../src/data/analysis-catalogue.js';
import { bindings } from '../src/generated/bindings/index.js';
import { BROWSER_TEXTS, browserText } from '../src/i18n/analysis-browser.js';
import { createTranslator } from '../src/i18n/messages.js';
import { analysisItems } from '../src/services/analysis-list.js';
import { fullForms } from '../src/services/method-references.js';
import { markMatch, searchAnalyses, searchKey } from '../src/services/analysis-search.js';

const byExport = JSON.parse(readFileSync(new URL('../src/data/beginner-guides/by-export.json', import.meta.url)));
const guides = (locale) => new Map(JSON.parse(readFileSync(new URL(`../src/data/beginner-guides/locales/${locale}.json`, import.meta.url))).entries.map((entry) => [entry.id, entry]));
const dedicated = analysisCatalogue.flatMap((group) => group.methods.map(({ id }) => id));

test('every analysis stands in exactly one place', () => {
  const placed = AREAS.flatMap((area) => Object.values(area.groups).flatMap(sectionsIn));
  assert.deepEqual(placed.filter((id, at) => placed.indexOf(id) !== at), [], 'listed twice');
  const all = [...dedicated, ...bindings.map(({ fn }) => `rs:${fn}`)];
  assert.deepEqual(all.filter((id) => !PLACES.has(id)), [], 'without a place');
  assert.deepEqual(placed.filter((id) => !all.includes(id)), [], 'unknown');
});

test('the first page has every dedicated analysis, once, and stays short', () => {
  assert.deepEqual(dedicated.filter((id) => !COMMON_SECTIONS.includes(id)), []);
  assert.equal(new Set(COMMON_SECTIONS).size, COMMON_SECTIONS.length);
  assert.ok(COMMON_SECTIONS.length <= 50);
  assert.ok(COMMON_SECTIONS.every((id) => PLACES.has(id)));
});

test('every area, heading and note has its words in eight languages', () => {
  const keys = [...AREAS.flatMap((area) => [area.id, ...Object.keys(area.groups).map((group) => `${area.id}.${group}`)]), ...COMMON.map(({ heading }) => heading)];
  for (const key of keys) assert.ok(BROWSER_TEXTS[key], key);
  for (const [key, row] of Object.entries(BROWSER_TEXTS)) {
    assert.equal(row.length, 8, key);
    assert.ok(row.every(Boolean), key);
    const slots = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const text of row) assert.equal(slots(text), slots(row[0]), `${key}: ${text}`);
    if (key.startsWith('note.')) assert.ok(PLACES.has(`rs:${key.slice(5)}`), key);
  }
  assert.equal(browserText('ja', 'found', { n: 3 }), '3 件');
});

test('one spelling for spaces, width, accents, hyphens and kana', () => {
  for (const [a, b] of [['t 検定', 'ｔ検定'], ['クラスカル・ウォリス', 'くらすかるうおりす'], ['Kruskal–Wallis', 'kruskal wallis'], ['régression', 'Regression'], ['ばらつき', 'バラツキ']]) assert.equal(searchKey(a), searchKey(b));
  assert.notEqual(searchKey('が'), searchKey('か'));
});

test('the search: the name first, then terms, then descriptions; dedicated analyses before the others', () => {
  const items = analysisItems('ja', createTranslator('ja'), byExport, guides('ja'));
  assert.equal(items.length, PLACES.size);
  const ids = (query) => searchAnalyses(items, query).map(({ id }) => id);
  assert.equal(ids('t 検定')[0], 'ttests');
  assert.equal(ids('ｔ検定')[0], 'ttests');
  assert.equal(ids('カイ二乗')[0], 'contingency');
  assert.equal(ids('cohensD')[0], 'rs:cohensD');
  assert.ok(ids('くらすかる').includes('rs:kruskalTest'));
  // Words that stand only in a description, together or apart.
  const described = searchAnalyses(items, '同じ対象の前後の測定');
  const paired = described.find(({ id }) => id === 'ttests');
  assert.ok(paired?.text.includes('同じ対象の前後の測定'));
  assert.ok(ids('前後の測定 平均').includes('ttests'));
  assert.deepEqual(ids('  '), []);
  assert.deepEqual(ids('存在しない手法名'), []);
});

test('every function is found first by its own name, every dedicated analysis by its terms', () => {
  const items = analysisItems('en', createTranslator('en'), byExport, new Map());
  for (const { fn } of bindings) assert.ok(searchAnalyses(items, fn).slice(0, 60).some(({ id }) => id === `rs:${fn}`), fn);
  for (const { id, terms } of analysisCatalogue.flatMap((group) => group.methods)) {
    for (const term of terms) assert.ok(searchAnalyses(items, term).slice(0, 60).some((found) => found.id === id), `${id}: ${term}`);
  }
});

test('an analysis is listed once: the same with all settings opens from the dedicated one, or by its function', () => {
  const items = analysisItems('ja', createTranslator('ja'), byExport, new Map());
  const ids = (query) => searchAnalyses(items, query).map(({ id }) => id);
  assert.ok(!ids('t 検定').includes('rs:tTest'));
  assert.ok(ids('ttest').includes('rs:tTest'));
  const every = { arimaMode: 'auto', metaInputMode: 'continuous', regressionModelType: 'linear', spectrumMethod: 'pgram', decompMethod: 'stl', qualityChartType: 'shewhart' };
  const other = { arimaMode: 'manual', metaInputMode: 'binary', metaBinaryMethod: 'MH', regressionModelType: 'ordinal', spectrumMethod: 'ar', decompMethod: 'mstl', qualityChartType: 'shewhart' };
  for (const [id, own] of SAME_AS) {
    assert.ok(PLACES.has(id) && dedicated.includes(own), id);
    assert.ok([every, other, { ...other, metaBinaryMethod: 'Peto' }].some((settings) => fullForms(own, settings).includes(id)), `${id} cannot be opened from ${own}`);
  }
  assert.deepEqual(fullForms('rs:tTest', {}), []);
});

test('the note says what an analysis needs or how it differs', () => {
  const items = new Map(analysisItems('en', createTranslator('en'), byExport, new Map()).map((item) => [item.id, item]));
  assert.equal(items.get('ttests').note, 'A numeric column and two groups, or two paired columns');
  assert.match(items.get('rs:tTest').note, /^Also in “/);
  assert.match(items.get('rs:lmCooksDistance').note, /another analysis/);
  assert.match(items.get('rs:ICC').note, /six/);
});

test('the words found in a description can be marked', () => {
  assert.deepEqual(markMatch('Compares two Means.', 'means'), ['Compares two ', 'Means', '.']);
  assert.deepEqual(markMatch('abc', 'x'), ['abc', '', '']);
});
