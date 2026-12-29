import { computed, reactive } from 'vue';

// One undo/redo timeline for the whole app. Each area (the dataset, the Notebook, …) registers
// how to undo and redo its own entries; the timeline only keeps the order of the operations,
// so Undo always reverts the most recent change wherever it happened.
//
// recordUndo({ domain, label, ...payload }) after a user operation. undo() / redo() dispatch to
// the domain. A domain handler returns false when it has nothing left to revert (e.g. the
// dataset history keeps only its last 30 changes); such entries are skipped.

const LIMIT = 100;
const state = reactive({ undo: [], redo: [] });
const domains = new Map();
let nextId = 1;

export function registerUndoDomain(name, { undo, redo, clearRedo } = {}) {
  domains.set(name, { undo, redo, clearRedo });
}

export function recordUndo(entry) {
  const recorded = { ...entry, id: nextId++ };
  state.undo.push(recorded);
  if (state.undo.length > LIMIT) state.undo.splice(0, state.undo.length - LIMIT);
  if (state.redo.length) {
    state.redo.splice(0);
    for (const domain of domains.values()) domain.clearRedo?.();
  }
  return recorded.id;
}

/** Replace the latest entry (for typing merged into one step) when it matches. */
export function updateLatestUndo(predicate, patch) {
  const latest = state.undo[state.undo.length - 1];
  if (!latest || !predicate(latest)) return false;
  Object.assign(latest, patch);
  return true;
}

export function undo() {
  while (state.undo.length) {
    const entry = state.undo.pop();
    if (domains.get(entry.domain)?.undo(entry) === false) continue;
    state.redo.push(entry);
    return entry;
  }
  return null;
}

export function redo() {
  while (state.redo.length) {
    const entry = state.redo.pop();
    if (domains.get(entry.domain)?.redo(entry) === false) continue;
    state.undo.push(entry);
    return entry;
  }
  return null;
}

/** Id of the most recent entry (null when there is none). */
export function latestUndoId() {
  return state.undo[state.undo.length - 1]?.id ?? null;
}

/** The area of the most recent entry (null when there is none). */
export function latestUndoDomain() {
  return state.undo[state.undo.length - 1]?.domain ?? null;
}

/** Undo one specific entry if it is still the most recent operation (used by "Undo" in toasts). */
export function undoIfLatest(id) {
  const entry = state.undo[state.undo.length - 1];
  if (entry?.id !== id) return false;
  state.undo.pop();
  // Where it cannot be reverted any more, the operation before it is not undone in its place.
  if (domains.get(entry.domain)?.undo(entry) === false) return false;
  state.redo.push(entry);
  return true;
}

/**
 * Forget a domain's entries (e.g. when a project load replaces its history) and optionally seed
 * it with the loaded steps: { undo: [...oldest → newest], redo: [...in the domain's redo order] }.
 */
export function resetUndoDomain(name, { undo: undoSeed = [], redo: redoSeed = [] } = {}) {
  for (const list of [state.undo, state.redo]) {
    for (let i = list.length - 1; i >= 0; i--) if (list[i].domain === name) list.splice(i, 1);
  }
  for (const entry of undoSeed) state.undo.push({ ...entry, domain: name, id: nextId++ });
  for (const entry of redoSeed) state.redo.push({ ...entry, domain: name, id: nextId++ });
}

export function useUndoHistory() {
  return {
    state,
    canUndo: computed(() => state.undo.length > 0),
    canRedo: computed(() => state.redo.length > 0),
    undoLabel: computed(() => state.undo[state.undo.length - 1]?.label || ''),
    redoLabel: computed(() => state.redo[state.redo.length - 1]?.label || ''),
    undo,
    redo,
  };
}
