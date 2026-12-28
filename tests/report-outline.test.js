import test from 'node:test';
import assert from 'node:assert/strict';
import { commonParts, includeNewest, linkSections, moveChapter, movePart, newestIncluded, orderSections, partsOf, reportChapters, reportOutline, setIncluded, setPart, shownChapters } from '../src/services/report-outline.js';
import { reportOutlineMessages } from '../src/i18n/report-outline.js';
import { serializeReportHtml } from '../src/services/report-export.js';

const section = (id, at, more = {}) => ({ id, title: id, sourceBlockId: 'card-' + id, sourceUpdatedAt: `2026-12-28T10:${at}:00Z`, included: true, includeResult: true, snapshot: {}, ...more });
// A model of 10:01 with two parts, one of them made last of all; then b and c.
const set = () => [section('c', '05'), section('b', '04'), section('m', '01'), section('m1', '02', { partOf: 'm' }), section('m2', '09', { partOf: 'm' })];
const ids = (sections) => sections.map(({ id }) => id).join(' ');
const numbers = (sections) => reportOutline(sections).map(({ section: { id }, number }) => `${number} ${id}`).join(', ');
const included = (sections) => ids(sections.filter((item) => item.included));

test('a chapter with its parts is numbered; reports from before are chapters throughout', () => {
  assert.equal(numbers(set()), '1 c, 2 b, 3 m, 3.1 m1, 3.2 m2');
  assert.equal(numbers([section('a', '01'), { ...section('b', '02'), included: undefined }]), '1 a, 2 b');
  assert.equal(numbers([section('a', '01', { partOf: 'gone' })]), '1 a');
});

test('a chapter takes its parts out with it; a part taken in alone is a chapter', () => {
  const sections = set();
  setIncluded(sections, sections[2], false);
  assert.equal(numbers(sections), '1 c, 2 b');
  setIncluded(sections, sections[4], true);
  assert.equal(numbers(sections), '1 c, 2 b, 3 m2');
  setIncluded(sections, sections[2], true);
  assert.equal(numbers(sections), '1 c, 2 b, 3 m, 3.1 m1, 3.2 m2');
});

test('a part taken out of its chapter stands after it, and goes back', () => {
  const sections = set();
  sections[3].apart = true;
  assert.equal(numbers(sections), '1 c, 2 b, 3 m, 3.1 m2, 4 m1');
  sections[3].apart = false;
  assert.equal(numbers(sections), '1 c, 2 b, 3 m, 3.1 m1, 3.2 m2');
});

test('a chapter moves with its parts, a part within its chapter, past those that are hidden', () => {
  assert.equal(ids(moveChapter(set(), 2, 0)), 'm m1 m2 c b');
  assert.equal(ids(movePart(set(), 'm', 1, 0)), 'c b m m2 m1');
  const sections = set();
  sections[1].included = false;
  assert.deepEqual(shownChapters(sections, true).map((chapter) => chapter.section.id), ['c', 'm']);
  assert.equal(ids(moveChapter(sections, 1, 0, true)), 'm m1 m2 c b');
  assert.equal(ids(moveChapter(sections, 0, 1, true)), 'b m m1 m2 c');
});

test('the three orders; a set is as new as its newest part, and its parts stay as calculated', () => {
  const sections = movePart(set(), 'm', 1, 0);
  assert.equal(ids(orderSections(sections, 'new')), 'm m1 m2 c b');
  assert.equal(ids(orderSections(sections, 'old')), 'b c m m1 m2');
  assert.equal(ids(orderSections(sections, 'record', ['card-b', 'card-m', 'card-c'])), 'b m m1 m2 c');
  assert.equal(ids(orderSections(sections, 'own')), 'c b m m2 m1');
});

test('going back in time changes only the chapters passed on the way', () => {
  const sections = [...set(), section('a', '00')];
  assert.deepEqual(newestIncluded(sections), { count: 4, total: 4, since: '2026-12-28T10:00:00Z' });
  setIncluded(sections, sections[0], false);
  includeNewest(sections, 3);
  assert.equal(included(sections), 'b m m1 m2');
  includeNewest(sections, 4);
  assert.equal(included(sections), 'b m m1 m2 a');
  includeNewest(sections, 0);
  assert.deepEqual([included(sections), newestIncluded(sections)], ['', { count: 0, total: 4, since: null }]);
  includeNewest(sections, 1);
  assert.equal(included(sections), 'm m1 m2');
});

test('what all chapters show: all, some or none, without what none has', () => {
  const sections = [section('a', '01', { snapshot: { code: { js: 'x' } }, includeCode: true }), section('b', '02', { snapshot: { code: { js: 'x', r: {} } }, includeCode: false })];
  const states = () => Object.fromEntries(commonParts(sections).map(({ key, state }) => [key, state]));
  assert.deepEqual(states(), { includeResult: 'all', includeComment: 'none', includeOptions: 'none', includeCode: 'some', includeRCode: 'all', includeProvenance: 'none' });
  setPart(sections, 'includeCode', true);
  assert.equal(states().includeCode, 'all');
  assert.ok(!partsOf(sections[0]).some(({ key }) => key === 'includeRCode'));
  assert.ok(!commonParts([section('a', '01')]).some(({ key }) => key === 'includeCode'));
});

test('sections are put where their chains say', () => {
  const sections = [section('b', '02'), section('a', '01'), section('c', '03')];
  linkSections(sections, new Map([['card-a', 'card-a'], ['card-b', 'card-a'], ['card-c', 'not in the report']]), ['card-a', 'card-b', 'card-c']);
  assert.deepEqual(reportChapters(sections).map(({ section: { id }, parts }) => [id, ids(parts)]), [['a', 'b'], ['c', '']]);
});

test('the exported page has the same numbers in its headings and its contents', () => {
  const sections = set();
  setIncluded(sections, sections[1], false);
  const html = serializeReportHtml({ title: 'R', includeToc: true, sections }, 'en');
  assert.deepEqual([...html.matchAll(/<(h[23])>(\d[^<]*)</g)].map(([, tag, text]) => [tag, text]), [['h2', '1. c'], ['h2', '2. m'], ['h3', '2.1. m1'], ['h3', '2.2. m2']]);
  assert.match(html, /<li>2\. m<\/li><li class="part">2\.1\. m1<\/li>/);
  assert.match(html, /id="section-m1"/);
});

test('the words are there in all languages, with the same places to fill', () => {
  const places = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const [locale, words] of Object.entries(reportOutlineMessages)) {
    assert.deepEqual(Object.keys(words), Object.keys(reportOutlineMessages.en), locale);
    for (const [key, text] of Object.entries(words)) assert.deepEqual(places(text), places(reportOutlineMessages.en[key]), locale + ' ' + key);
  }
  assert.equal(Object.keys(reportOutlineMessages).length, 8);
});
