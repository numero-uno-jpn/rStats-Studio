import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeReportHtml } from '../src/services/report-export.js';

const report = {
  title: 'Clinical <report>',
  subtitle: 'Primary outcome',
  author: 'Research team',
  createdAt: '2026-12-15T00:00:00.000Z',
  includeDatasetSummary: true,
  includeToc: true,
  dataset: { name: 'Clinical data', revision: 7, rows: 24, variables: 7 },
  sections: [
    {
      sourceBlockId: 'analysis-1',
      title: 'Descriptive summary',
      included: true,
      includeResult: true,
      includeComment: true,
      includeOptions: true,
      includeProvenance: true,
      comment: 'Check <outliers> & missingness.',
      sourceDatasetRevision: 7,
      snapshot: {
        engineName: 'rStats.js',
        engineVersion: '1.44.0',
        updatedAt: '2026-12-15T00:01:00.000Z',
        options: { variable: 'score' },
        result: { formattedByLocale: { en: 'Mean = 10', ja: '平均 = 10' }, plotData: { kind: 'histogram' } },
      },
    },
    {
      sourceBlockId: 'analysis-2',
      title: 'Excluded section',
      included: false,
      snapshot: { result: { formatted: 'Must not appear' } },
    },
  ],
};

test('print-ready report HTML includes selected sections, options, comments and provenance', () => {
  const html = serializeReportHtml(report, 'en');
  assert.match(html, /Clinical &lt;report&gt;/);
  assert.match(html, /Clinical data/);
  assert.match(html, /Mean = 10/);
  assert.match(html, /Check &lt;outliers&gt; &amp; missingness/);
  assert.match(html, /rStats.js/);
  assert.match(html, /1.44.0/);
  assert.match(html, /\@media print/);
  assert.doesNotMatch(html, /Must not appear/);
  assert.match(html, /Plot data is preserved in the report snapshot/i);
});

test('report HTML uses the requested localized saved result output and labels', () => {
  const html = serializeReportHtml(report, 'ja');
  assert.match(html, /平均 = 10/);
  assert.match(html, /目次/);
  assert.match(html, /データセット/);
  const headings = { en:'Contents', ja:'目次', zh:'目录', ko:'목차', es:'Contenido', de:'Inhalt', fr:'Sommaire', 'pt-BR':'Sumário' };
  for (const [locale, heading] of Object.entries(headings)) {
    assert.match(serializeReportHtml(report, locale), new RegExp(heading));
  }
});
