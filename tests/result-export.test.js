import test from 'node:test';
import assert from 'node:assert/strict';
import { REPORT_STATE_TEXTS } from '../src/i18n/report-state.js';
import { RESULT_EXPORT_TEXTS } from '../src/i18n/result-export.js';
import { analysisSignature } from '../src/services/analysis-signature.js';
import { reportPlainText, serializeReportHtml } from '../src/services/report-export.js';
import { singleReport } from '../src/services/report-section.js';

const dataset = { id: 'd1', revision: 3, name: 'Clinic', rows: [['1'], ['2']], variables: [{ id: 'a', name: 'Score' }] };
const record = {
  id: 'r1', datasetId: 'd1', inputRevision: 3, section: 'descriptive', title: 'Scores <2026>', comment: 'Looks fine.', runAt: '2026-12-27T00:00:00.000Z', engineVersion: '1.49.3',
  result: { formattedByLocale: { en: 'Mean = 10', ja: '平均 = 10' } },
};
const captured = { figures: [{ title: 'Histogram', svg: '<svg id="figure"></svg>' }], skipped: 0 };

test('the report of one analysis has its title once, its result, figures and comment', () => {
  const html = serializeReportHtml(singleReport(record, { dataset, locale: 'en', captured }), 'en');
  assert.equal(html.match(/<h1>Scores &lt;2026&gt;<\/h1>/g).length, 1);
  assert.doesNotMatch(html, /<h2>1\. /);
  assert.match(html, /Mean = 10/);
  assert.match(html, /<svg id="figure">/);
  assert.match(html, /Looks fine\./);
  assert.match(html, /Clinic/);
});

test('the summary of the data is left out when the card is of another dataset', () => {
  const report = singleReport({ ...record, datasetId: 'other' }, { dataset, locale: 'en', captured });
  assert.equal(report.includeDatasetSummary, false);
});

test('as plain text the report follows the result language', () => {
  const text = reportPlainText(singleReport(record, { dataset, locale: 'en', captured }), 'ja');
  assert.match(text, /^Scores <2026>\n/);
  assert.match(text, /平均 = 10/);
  assert.match(text, /Looks fine\./);
  assert.doesNotMatch(text, /<svg/);
});

test('a result that is not from the present data says so in the report, also as text', () => {
  const made = (state) => singleReport({ ...record, status: state }, { dataset, locale: 'en', captured });
  for (const [state, words] of [['stale', /were changed after this result/], ['blocked', /were changed after this result/], ['error', /last calculation of this analysis failed/], ['running', /still being calculated/]]) {
    assert.match(serializeReportHtml(made(state), 'en'), new RegExp('<p class="state-note">[^<]*' + words.source), state);
    assert.match(reportPlainText(made(state), 'en'), words, state);
  }
  for (const state of ['latest', undefined]) assert.doesNotMatch(serializeReportHtml(made(state), 'en'), /<p class="state-note">/);
  assert.match(reportPlainText(made('stale'), 'ja'), /計算し直していません/);
});

test('a fixed card, whose stored status stays, is compared with the data of now', () => {
  const data = (value) => ({ id: 'd1', revision: 3, name: 'Clinic', rows: [{ Score: value }], variables: [{ id: 'a', name: 'Score', type: 'number', role: 'continuous' }] });
  const dependencies = { columnIds: ['a'] };
  const card = { ...record, status: 'latest', fixed: true, dependencies, signature: analysisSignature(data(1), dependencies) };
  const stateWith = (dataset) => singleReport(card, { dataset, locale: 'en', captured, records: [card] }).sections[0].snapshot.state;
  assert.equal(stateWith(data(1)), 'latest');
  assert.equal(stateWith(data(2)), 'stale');
});

test('the notes on the state are in the eight languages', () => {
  for (const [state, texts] of Object.entries(REPORT_STATE_TEXTS)) assert.equal(new Set(texts).size, 8, state);
});

test('the words of the menu are in the eight languages', () => {
  for (const [key, texts] of Object.entries(RESULT_EXPORT_TEXTS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every((value) => value.trim()), key);
  }
});

test('a chapter is out of date when the note about its card is, also of a fixed card', async () => {
  const { isNoteOld } = await import('../src/services/report-section.js');
  const card = { id: 'c', status: 'stale' };
  const chapter = (state) => ({ snapshot: { state } });
  const now = { dataset: { id: 'd', variables: [], rows: [] }, records: [card] };
  assert.equal(isNoteOld(chapter('stale'), card, now), false);
  assert.equal(isNoteOld(chapter('stale'), { ...card, status: 'latest' }, now), true);
  assert.equal(isNoteOld(chapter('latest'), card, now), true);
  assert.equal(isNoteOld(chapter(undefined), card, now), false);
});
