// Card signatures and card states (docs/NOTEBOOK_DATA_CHANGES.ja.md §5, §6).
//
// A signature summarises the data an analysis read: the dataset id, each used column's id, type, role
// and definitions (missing codes and range, level order, excluded), the row filter, and the used
// columns' values row by row (keyed by row id; in row order only for analyses that depend on order).
// Column names are not part of it, so renaming a column keeps a card up to date. A card that uses the fitted model of another
// card is as up to date as that one (services/card-models.js).
//
// A card's state is then one of:
//   latest     ① computed from the current data
//   running    ② being computed
//   stale      ③ the data changed; it can be recalculated with the same settings
//   blocked    ④ it cannot be recalculated as it is (reasons: a column is missing, no longer numeric, excluded)
//   otherData  ⑤ made from another dataset (another file or project)
//   error      ⑥ recalculated with the current data and failed
import { toRaw } from 'vue';
import { modelsChanged } from './card-models.js';

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

function hashString(hash, text) {
  let h = hash;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME) >>> 0;
  }
  return h;
}

// Two independent 32-bit FNV-1a streams (different seeds) make an accidental match very unlikely.
function createHasher() {
  let a = FNV_OFFSET;
  let b = 0x9e3779b9;
  return {
    add(value) {
      const text = typeof value === 'string' ? 's' + value : JSON.stringify(value ?? null);
      a = hashString(a, text + '\u0001');
      b = hashString(b, '\u0002' + text);
    },
    digest: () => a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0'),
  };
}

/** A short text that differs for different plain data. */
export function contentKey(value) {
  const hasher = createHasher();
  hasher.add([value]);
  return hasher.digest();
}

const NUMERIC_TYPES = new Set(['number', 'integer']);

function describeVariable(variable) {
  if (!variable) return null;
  return {
    id: variable.id,
    type: variable.type ?? null,
    role: variable.role ?? null,
    levels: variable.levels ?? null,
    missingCodes: variable.missingCodes ?? null,
    missingRange: variable.missingRange ?? null,
    excluded: Boolean(variable.excluded),
  };
}

const cache = new WeakMap();

/** The signature of `dataset` as seen by an analysis with these dependencies (services/analysis-dependencies.js). */
export function analysisSignature(shown, dependencies) {
  // Vue's proxy and the data behind it are the same data: one signature for both, read without the proxy.
  const dataset = toRaw(shown);
  if (dependencies?.independent) return 'independent';
  if (!dataset || !Array.isArray(dataset.variables) || !Array.isArray(dataset.rows) || !dependencies) return null;
  const key = JSON.stringify([dependencies.datasetWide, dependencies.columnIds, dependencies.rowOrderSensitive, dependencies.rowCondition ?? '']);
  let perDataset = cache.get(dataset);
  if (!perDataset) { perDataset = new Map(); cache.set(dataset, perDataset); }
  if (perDataset.has(key)) return perDataset.get(key);

  const hasher = createHasher();
  hasher.add(dataset.id ?? null);
  hasher.add(dataset.rowFilter?.expression?.trim() || '');
  // Only when there is one: the cards from before it could be written keep their signature.
  if (dependencies.rowCondition) hasher.add({ rowCondition: dependencies.rowCondition });
  const variables = dependencies.datasetWide
    ? dataset.variables
    : [...new Set(dependencies.columnIds || [])].sort().map((id) => dataset.variables.find((variable) => variable.id === id) ?? { id, missing: true });
  for (const variable of variables) hasher.add(variable.missing ? { id: variable.id, missing: true } : describeVariable(variable));
  const present = variables.filter((variable) => !variable.missing);
  const rows = dependencies.rowOrderSensitive || dependencies.datasetWide
    ? toRaw(dataset.rows)
    : [...toRaw(dataset.rows)].sort((x, y) => (String(x.__rowId) < String(y.__rowId) ? -1 : String(x.__rowId) > String(y.__rowId) ? 1 : 0));
  for (const item of rows) {
    const row = toRaw(item);
    hasher.add(String(row.__rowId));
    for (const variable of present) hasher.add(row[variable.name]);
  }
  const signature = hasher.digest();
  perDataset.set(key, signature);
  return signature;
}

/** Why a card cannot be recalculated with the current data as it is (empty when it can). */
export function blockingReasons(record, dataset) {
  const dependencies = record.dependencies;
  if (!dependencies || dependencies.datasetWide) return [];
  const created = record.inputSnapshot?.dataset?.variables || [];
  const reasons = [];
  for (const id of dependencies.columnIds || []) {
    const before = created.find((variable) => variable.id === id);
    // '' when nothing knows its name any more: shown in words, never as its ID.
    const name = before?.name ?? '';
    const now = dataset.variables.find((variable) => variable.id === id);
    if (!now) reasons.push({ kind: 'missing', columnId: id, name });
    else if (before && NUMERIC_TYPES.has(before.type) && !NUMERIC_TYPES.has(now.type)) reasons.push({ kind: 'notNumeric', columnId: id, name: now.name });
    // The row filter may read a column that is not used in analyses. Cards from before that was kept: it was so when they were made.
    else if (now.excluded && !(dependencies.filterOnlyColumnIds ? dependencies.filterOnlyColumnIds.includes(id) : before?.excluded)) reasons.push({ kind: 'excluded', columnId: id, name: now.name });
  }
  return reasons;
}

/** For a card made from another dataset: can the same analysis run on the current data (all column names present)? */
export function canRunOnCurrent(record, dataset) {
  const created = record.inputSnapshot?.dataset?.variables;
  if (!Array.isArray(created) || !created.length) return false;
  return created.every((variable) => dataset.variables.some((current) => current.name === variable.name && !current.excluded));
}

/**
 * The card's state with the current data: { state, reasons, canRunOnCurrent }.
 * Cards without a signature (made before signatures existed) keep their stored status.
 * `records`: the Notebook. With it, a card that used the fitted model of another card is out of date with that model.
 */
export function classifyCard(record, dataset, records = null) {
  const own = classifyByData(record, dataset);
  return own.state === 'latest' && records && modelsChanged(record, dataset, records) ? { state: 'stale', reasons: [] } : own;
}

function classifyByData(record, dataset) {
  if (!record) return { state: 'latest', reasons: [] };
  if (record.status === 'running') return { state: 'running', reasons: [] };
  // Made from a table typed by hand: always as its settings say, whatever the data are.
  if (record.dependencies?.independent) return { state: record.status === 'error' ? 'error' : 'latest', reasons: [] };
  if (record.datasetId && dataset?.id && record.datasetId !== dataset.id) {
    return { state: 'otherData', reasons: [], canRunOnCurrent: canRunOnCurrent(record, dataset) };
  }
  if (!record.signature) {
    const legacy = { latest: 'latest', stale: 'stale', error: 'error' }[record.status] || 'stale';
    return { state: legacy, reasons: [] };
  }
  const reasons = blockingReasons(record, dataset);
  if (reasons.length) return { state: 'blocked', reasons };
  const current = analysisSignature(dataset, record.dependencies);
  if (record.errorSignature && current === record.errorSignature) return { state: 'error', reasons: [] };
  if (current === record.signature) return { state: 'latest', reasons: [] };
  return { state: 'stale', reasons: [] };
}
