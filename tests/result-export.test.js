import test from 'node:test';
import assert from 'node:assert/strict';
import { RESULT_EXPORT_TEXTS } from '../src/i18n/result-export.js';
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

test('the words of the menu are in the eight languages', () => {
  for (const [key, texts] of Object.entries(RESULT_EXPORT_TEXTS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every((value) => value.trim()), key);
  }
});
