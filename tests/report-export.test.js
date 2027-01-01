import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeReportHtml } from '../src/services/report-export.js';
import { reportSection } from '../src/services/report-section.js';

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

test('report HTML embeds safe SVG geometry from saved rStats.js plot coordinates', () => {
  const withPlot = {
    ...report,
    sections: [{
      ...report.sections[0],
      title: 'Forest <plot>',
      snapshot: {
        ...report.sections[0].snapshot,
        result: {
          ...report.sections[0].snapshot.result,
          plotData: { layers: {
            'studies<script>bad</script>': [
              { label: 'Study 1', y: 3, estimate: 0.2, lower: -0.1, upper: 0.5 },
              { label: 'Study 2', y: 2, estimate: 0.6, lower: 0.3, upper: 0.9 },
            ],
            pooled: [{ y: 1, estimate: 0.4, lower: 0.1, upper: 0.7 }],
            history: [{ x: 1, y: 0.1 }, { x: 2, y: 0.4 }],
            region: [{ xmin: 0, xmax: 1, y: 0.5 }],
          } },
        },
      },
    }],
  };
  const html = serializeReportHtml(withPlot, 'en');
  assert.match(html, /<svg[^>]+role="img"/);
  assert.match(html, /<polyline/);
  assert.match(html, /<circle/);
  assert.match(html, /<line/);
  assert.match(html, /stroke-opacity=\"\.45\"/);
  assert.match(html, /Forest &lt;plot&gt;/);
  assert.doesNotMatch(html, /<script>bad/);
  assert.doesNotMatch(html, /Plot data is preserved in the report snapshot/i);
});

test('report HTML renders multiple saved engine plots as separate figures', () => {
  const multiPlot = {
    ...report,
    sections: [{
      ...report.sections[0],
      snapshot: {
        ...report.sections[0].snapshot,
        result: {
          plots: [
            { name: 'forestData', plotData: { layers: { studies: [{ x: 0.2, y: 2 }, { x: 0.5, y: 1 }] } } },
            { name: 'funnelData', plotData: { layers: { studies: [{ x: 0.1, y: 0.4 }, { x: 0.3, y: 0.2 }] } } },
            { name: 'unsupported', plotData: { kind: 'legacy' } },
          ],
        },
      },
    }],
  };
  const html = serializeReportHtml(multiPlot, 'en');
  assert.equal((html.match(/<figure class="report-plot">/g) || []).length, 2);
  assert.match(html, /forestData/);
  assert.match(html, /funnelData/);
  assert.match(html, /one or more plot shapes could not be rendered/i);
});

test('stored figures are embedded as drawn in the app, with a note for the ones left out', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kaplan–Meier survival curve"><path d="M0,0"/></svg>';
  const html = serializeReportHtml({
    title: 'Figures',
    sections: [{
      sourceBlockId: 'analysis-2', title: 'Survival', included: true, includeResult: false,
      snapshot: { figures: [{ title: 'Kaplan–Meier survival curve', svg }], figuresSkipped: 2, result: { plotData: { layers: { steps: [{ x: 1, y: 1 }] } } } },
    }],
  }, 'en');
  assert.match(html, /<figure class="report-plot"><figcaption>Kaplan–Meier survival curve<\/figcaption><svg /);
  assert.match(html, /left out because they are too large for the report: 2/);
  assert.doesNotMatch(html, /viewBox="0 0 800 370"/, 'the old drawing is not used when figures are stored');
});

test('reports saved before figures were stored keep the drawing of the saved plot data', () => {
  const html = serializeReportHtml({
    title: 'Old',
    sections: [{ sourceBlockId: 'a', title: 'Old', included: true, includeResult: false, snapshot: { result: { plotData: { layers: { points: [{ x: 1, y: 2 }, { x: 2, y: 3 }] } } } } }],
  }, 'en');
  assert.match(html, /viewBox="0 0 800 370"/);
});

test('estimated means over an interaction say so below their figures, in the language of the report', () => {
  const record = { id: 'r', section: 'regression', title: 'Model', result: { kind: 'regression', emm: { grid: { messages: ['NOTE: Results may be misleading due to involvement in interactions'] } } } };
  const section = reportSection(record, { dataset: { id: 'd', name: 'D', variables: [], rows: [] }, locale: 'ja' });
  for (const figures of [undefined, [{ title: 'Means', svg: '<svg></svg>' }]]) {
    const report = { title: 'R', sections: [{ ...section, snapshot: { ...section.snapshot, ...(figures ? { figures } : {}) } }] };
    assert.match(serializeReportHtml(report, 'ja'), /class="paper-note">[^<]*交互作用/);
    assert.match(serializeReportHtml(report, 'de'), /class="paper-note">[^<]*Interaktion/);
  }
  assert.equal(reportSection({ ...record, result: { kind: 'regression' } }, { dataset: { id: 'd', variables: [], rows: [] }, locale: 'ja' }).snapshot.notes, undefined);
});
