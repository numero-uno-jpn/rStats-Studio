export const DATA_HISTORY_LIMIT = 30;

function normalizeHistory(history = {}) {
  return {
    undo: Array.isArray(history.undo) ? history.undo : [],
    redo: Array.isArray(history.redo) ? history.redo : [],
  };
}

export function recordDatasetChange(history, before, after, limit = DATA_HISTORY_LIMIT) {
  const current = normalizeHistory(history);
  return {
    undo: [...current.undo, { before, after }].slice(-Math.max(1, limit)),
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
