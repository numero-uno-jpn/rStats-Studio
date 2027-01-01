// Tables and figures put aside for reports from Table 1 and the chart builder (docs/UI_SPECIFICATION.ja.md §103): copies of that
// moment, kept in the project (`reportItems`). In the report dialog they stand beside the cards of the Notebook.
import { RESULT_TABLE_LOCALES } from '../i18n/result-tables.js';
import { reportItemText } from '../i18n/report-items.js';
import { tableOneLabel } from '../i18n/table-one.js';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION } from './rstats.js';
import { createTableOneFormatter } from './table-one-format.js';

export const MAX_REPORT_ITEMS = 500;
const inEvery = (make) => Object.fromEntries(RESULT_TABLE_LOCALES.map((locale) => [locale, make(locale)]));

/** What a screen gives, with where it is from. */
export const reportItem = (made, dataset) => ({
  columns: [], tables: {}, notes: {}, figures: [], ...made,
  id: crypto.randomUUID(), createdAt: new Date().toISOString(), engineVersion: RSTATS_ENGINE_VERSION,
  datasetId: dataset.id ?? null, datasetRevision: dataset.revision ?? null,
});

/** Table 1 in every language, from its model: nothing is calculated again. `expression`: the row filter it was made with. */
export function tableOneItem(model, { columns, expression = '' }) {
  return {
    kind: 'table-one', title: 'Table 1', columns,
    tables: inEvery((locale) => {
      const { header, body, notes } = createTableOneFormatter({ locale, label: tableOneLabel(locale), options: model.options }).matrix(model);
      // The levels stand in from the name of their variable: a page does not show spaces at the beginning.
      const indented = (text) => String(text).replace(/^ +/, (spaces) => '\u00a0'.repeat(spaces.length * 2));
      // Without a title: that of the section stands above it.
      return [{ title: '', header, body: body.map(([name, ...cells]) => [indented(name), ...cells]), notes, text: header.map((_, index) => index === 0) }];
    }),
    notes: inEvery((locale) => (expression ? [reportItemText(locale)('filter', { expression })] : [])),
  };
}

export const isOfOtherData = (item, dataset) => item.datasetId !== (dataset.id ?? null) || item.datasetRevision !== (dataset.revision ?? null);

/** As a section of a report (report-section.js has those of the cards). */
export function itemSection(item, dataset) {
  return {
    id: crypto.randomUUID(),
    sourceBlockId: item.id,
    sourceUpdatedAt: item.createdAt,
    sourceDatasetRevision: item.datasetRevision,
    sourceTitle: item.title,
    sourceComment: '',
    sourceColumns: [...item.columns],
    title: item.title,
    comment: '',
    included: true,
    includeComment: true,
    includeProvenance: true,
    snapshot: {
      id: item.id, kind: item.kind, title: item.title, section: item.kind, state: isOfOtherData(item, dataset) ? 'outdated' : null,
      runAt: item.createdAt, engineName: RSTATS_ENGINE_NAME, engineVersion: item.engineVersion, datasetId: item.datasetId, datasetRevision: item.datasetRevision,
      code: null, options: null, result: { tables: item.tables }, notes: item.notes, figures: item.figures, figuresFailed: item.figuresFailed ?? 0,
    },
  };
}
export const isItemSection = (section) => Boolean(section.snapshot?.kind);
