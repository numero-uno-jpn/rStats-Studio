export const DATA_HISTORY_LIMIT = 30;

function normalizeHistory(history = {}) {
  return {
    undo: Array.isArray(history.undo) ? history.undo : [],
    redo: Array.isArray(history.redo) ? history.redo : [],
  };
}

export function recordDatasetChange(history, before, after, {
  limit = DATA_HISTORY_LIMIT,
  group = null,
  now = Date.now(),
  mergeWindow = 400,
  summary = null,
} = {}) {
  const current = normalizeHistory(history);
  const previous = current.undo[current.undo.length - 1];
  if (group && previous?.group === group && now - previous.timestamp <= mergeWindow) {
    const undo = current.undo.slice();
    const priorSummary = previous.summary || {};
    const nextSummary = summary || {};
    const changedRowIds = [...new Set([...(priorSummary.changedRowIds || []), ...(nextSummary.changedRowIds || [])])];
    const changedColumnIds = [...new Set([...(priorSummary.changedColumnIds || []), ...(nextSummary.changedColumnIds || [])])];
    const changedMetadataIds = [...new Set([...(priorSummary.changedMetadataIds || []), ...(nextSummary.changedMetadataIds || [])])];
    const changedColumnNames = [...new Set([...(priorSummary.changedColumnNames || []), ...(nextSummary.changedColumnNames || [])])];
    const mergedSummary = {
      ...priorSummary,
      ...nextSummary,
      datasetReplaced: Boolean(priorSummary.datasetReplaced || nextSummary.datasetReplaced),
      rowSetChanged: Boolean(priorSummary.rowSetChanged || nextSummary.rowSetChanged),
      rowOrderChanged: Boolean(priorSummary.rowOrderChanged || nextSummary.rowOrderChanged),
      schemaChanged: Boolean(priorSummary.schemaChanged || nextSummary.schemaChanged),
      columnOrderChanged: Boolean(priorSummary.columnOrderChanged || nextSummary.columnOrderChanged),
      changedRowIds,
      changedColumnIds,
      changedMetadataIds,
      changedColumnNames,
      changedRows: changedRowIds.length,
      changedColumns: changedColumnIds.length,
      changedMetadata: changedMetadataIds.length,
    };
    undo[undo.length - 1] = { ...previous, after, timestamp: now, summary: mergedSummary };
    return { undo, redo: [] };
  }
  return {
    undo: [...current.undo, { before, after, group, timestamp: now, summary }].slice(-Math.max(1, limit)),
    redo: [],
  };
}

export function undoDatasetChange(history) {
  const current = normalizeHistory(history);
  const entry = current.undo[current.undo.length - 1];
  if (!entry) return { history: current, dataset: null };
  return {
    history: {
      undo: current.undo.slice(0, -1),
      redo: [...current.redo, entry],
    },
    dataset: entry.before,
  };
}

export function redoDatasetChange(history) {
  const current = normalizeHistory(history);
  const entry = current.redo[current.redo.length - 1];
  if (!entry) return { history: current, dataset: null };
  return {
    history: {
      undo: [...current.undo, entry],
      redo: current.redo.slice(0, -1),
    },
    dataset: entry.after,
  };
}
