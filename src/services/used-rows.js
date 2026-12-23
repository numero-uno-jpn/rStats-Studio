// The rows an analysis will use, for the choices of the settings (which values a column has, how many groups there are):
// after the missing codes and the row filter, as buildAnalysisDataset gives them to run.js.
import { toRaw } from 'vue';
import { buildAnalysisDataset } from './data-definitions.js';

/** All rows while the row filter cannot be read: the run reports that. */
export function usedRows(dataset) {
  const raw = toRaw(dataset);
  try { return buildAnalysisDataset(raw).dataset.rows; } catch { return raw.rows; }
}
