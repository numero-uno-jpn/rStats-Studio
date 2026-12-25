// The rows an analysis will use, for the choices of the settings (which values a column has, how many groups there are):
// after the missing codes and the row filter, as buildAnalysisDataset gives them to run.js.
import { toRaw } from 'vue';
import { withOwnRows } from './analysis-rows.js';
import { buildAnalysisDataset } from './data-definitions.js';

/** The data as the form of an analysis sees them; without its condition while that cannot be read (the run reports that). */
export function withReadableRows(dataset, expression) {
  try { return withOwnRows(dataset, expression?.trim()); } catch { return dataset; }
}
/** All rows while the row filter cannot be read: the run reports that. `own`: the condition of the analysis, when it is not in the data. */
export function usedRows(dataset, own = '') {
  const raw = withReadableRows(toRaw(dataset), own);
  try { return buildAnalysisDataset(raw).dataset.rows; } catch { return raw.rows; }
}
