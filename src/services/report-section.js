// A Notebook card as a section of a report, for the report builder (components/ReportBuilder.vue) and for the report
// of one analysis (composables/useResultExport.js): both say the same of a card.
import { meansCautions } from '../i18n/engine-notes.js';
import { reportStateText } from '../i18n/report-state.js';
import { RESULT_TABLE_LOCALES } from '../i18n/result-tables.js';
import { analysisTableTexts } from '../analyses/registry.js';
import { classifyCard, contentKey } from './analysis-signature.js';
import { reportColumns, reportOptions } from './report-options.js';

const clone = (value) => JSON.parse(JSON.stringify(value));

export const reportDataset = (dataset) => ({
  id: dataset.id || null,
  revision: dataset.revision ?? null,
  name: dataset.name || '',
  rows: dataset.rows.length,
  variables: dataset.variables.length,
});

/** Which figure of the result is shown and how, as a short text: a report has it as it was then. */
export const figureKey = ({ figure }) => (figure && Object.keys(figure).length ? contentKey(figure) : '');

/** The state of the card with the data of now, as the line above its result says it. `records`: the Notebook. */
const stateOf = (record, dataset, records) => (record.signature ? classifyCard(record, dataset, records).state : record.status) ?? null;

/** Whether the note about the card's state in this chapter is no longer that of now. Chapters of earlier versions say nothing of it. */
export const isNoteOld = (section, record, { dataset, records }) => section.snapshot?.state !== undefined
  && reportStateText(section.snapshot.state, 'en') !== reportStateText(stateOf(record, dataset, records), 'en');

export function reportSection(record, { dataset, locale, records = null }) {
  const result = record.result || {};
  const plotSnapshots = [];
  const addPlot = (name, value) => {
    if (value?.layers && typeof value.layers === 'object') {
      plotSnapshots.push({ name, plotData: clone(value) });
    }
  };
  for (const [name, value] of Object.entries(result)) addPlot(name, value);
  if (result.emm && typeof result.emm === 'object') {
    for (const [name, value] of Object.entries(result.emm)) addPlot('emm.' + name, value);
  }
  // Below the figures of the estimated means, which are in no table.
  const cautions = meansCautions(result.emm, locale).length ? Object.fromEntries(RESULT_TABLE_LOCALES.map((code) => [code, meansCautions(result.emm, code)])) : null;
  const title = record.title || record.label || record.section || 'Analysis';
  const revision = record.inputRevision ?? record.datasetRevision ?? dataset.revision ?? null;
  const snapshot = {
    id: record.id,
    title,
    section: record.section || null,
    state: stateOf(record, dataset, records),
    createdAt: record.createdAt || null,
    updatedAt: record.updatedAt || null,
    runAt: record.runAt || null,
    engineName: record.engineName || 'rStats.js',
    engineVersion: record.engineVersion || null,
    datasetId: record.datasetId || dataset.id || null,
    datasetRevision: revision,
    locale: record.locale || locale,
    // Without it: run before the code was kept.
    code: result.code ? { js: result.code.js, ...(result.code.r ? { r: result.code.r } : {}) } : null,
    ...(cautions ? { notes: cautions } : {}),
    options: record.options ? reportOptions(clone({ ...record, result: null }), dataset) : null,
    result: {
      formattedByLocale: result.formattedByLocale ? clone(result.formattedByLocale) : null,
      formatted: typeof result.formatted === 'string' ? result.formatted : null,
      // As they are now, in every language (services/result-table.js).
      tables: analysisTableTexts(record),
      text: typeof result.text === 'string' ? result.text : null,
      summary: result.summary ? clone(result.summary) : null,
      plotData: plotSnapshots.length ? null : (result.plotData ? clone(result.plotData) : null),
      plots: plotSnapshots,
    },
  };
  return {
    id: crypto.randomUUID(),
    sourceBlockId: record.id,
    sourceUpdatedAt: record.updatedAt || record.createdAt || null,
    sourceDatasetRevision: revision,
    sourceTitle: title,
    sourceComment: record.comment || '',
    sourceFigure: figureKey(record),
    sourceColumns: reportColumns(record, dataset),
    title,
    comment: record.comment || '',
    included: true,
    includeResult: true,
    includeComment: true,
    includeOptions: true,
    includeCode: true,
    includeRCode: true,
    includeProvenance: true,
    snapshot,
  };
}

/** The report of one card alone: its title is the title of the report. `captured`: its figures (ReportFigureCapture). */
export function singleReport(record, { dataset, locale, captured, records }) {
  const section = reportSection(record, { dataset, locale, records });
  if (captured) Object.assign(section.snapshot, { figures: captured.figures, figuresSkipped: captured.skipped, figuresFailed: captured.failed });
  return {
    title: section.title,
    single: true,
    createdAt: new Date().toISOString(),
    dataset: reportDataset(dataset),
    // The data shown now can be another dataset than the one of the card.
    includeDatasetSummary: !record.datasetId || record.datasetId === dataset.id,
    includeToc: false,
    sections: [section],
  };
}
