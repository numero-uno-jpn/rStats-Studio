// The data each Notebook card was computed from, kept once per version (docs/NOTEBOOK_DATA_CHANGES.ja.md
// 8-2), so that "Load the data it was made from" can bring the whole dataset back.
//
//   versions: { [key]: { dataset, savedAt, reduced } }   key: content signature of the whole dataset
//   card.datasetVersion: the key of the data it read
//
// Versions no card refers to are dropped. Above the size limit, the oldest versions are reduced to the
// columns their cards used (reduced: true).
import { analysisSignature } from './analysis-signature.js';

export const DATASET_VERSIONS_LIMIT = 50 * 1024 * 1024; // characters of JSON, about bytes

const WHOLE_DATASET = { datasetWide: true, columnIds: [], rowOrderSensitive: true };

/** The key of a dataset's content (same data → same key, whatever object holds it). */
export function datasetVersionKey(dataset) {
  return analysisSignature(dataset, WHOLE_DATASET);
}

const clone = (value) => JSON.parse(JSON.stringify(value));
// The places of the columns among those there were then belong to a card's own copy. In data that are worked with they would
// give a column added later the name of another one.
const withoutPositions = ({ columnPositions: _, ...dataset }) => dataset;
const sizeOf = (version) => JSON.stringify(version.dataset).length;

/** The dataset with only these columns (and the row ids). */
export function reduceToColumns(dataset, columnIds) {
  const keep = dataset.variables.filter((variable) => columnIds.includes(variable.id));
  const names = keep.map((variable) => variable.name);
  return {
    ...dataset,
    variables: keep,
    rows: dataset.rows.map((row) => Object.fromEntries([['__rowId', row.__rowId], ...names.map((name) => [name, row[name]])])),
  };
}

function usedColumns(key, records) {
  const ids = new Set();
  for (const record of records) {
    if (record.datasetVersion !== key) continue;
    if (!record.dependencies || record.dependencies.datasetWide) return null; // needs every column
    for (const id of record.dependencies.columnIds || []) ids.add(id);
  }
  return [...ids];
}

/** Versions referred to by the cards only, within the size limit. */
export function pruneVersions(versions, records, limit = DATASET_VERSIONS_LIMIT) {
  const referenced = new Set(records.map((record) => record.datasetVersion).filter(Boolean));
  const next = Object.fromEntries(Object.entries(versions || {}).filter(([key]) => referenced.has(key)));
  let total = Object.values(next).reduce((sum, version) => sum + sizeOf(version), 0);
  const oldestFirst = Object.entries(next).sort(([, a], [, b]) => String(a.savedAt).localeCompare(String(b.savedAt)));
  for (const [key, version] of oldestFirst) {
    if (total <= limit) break;
    if (version.reduced) continue;
    const columns = usedColumns(key, records);
    if (!columns) continue;
    const reduced = { ...version, dataset: reduceToColumns(version.dataset, columns), reduced: true };
    total += sizeOf(reduced) - sizeOf(version);
    next[key] = reduced;
  }
  return next;
}

/**
 * The versions with this dataset added (once per content), then pruned. `dependencies` are those of the
 * card about to refer to it (it is not among `records` yet). Returns { versions, key }.
 */
export function addVersion(versions, dataset, records, { dependencies = null, recordId = null, limit = DATASET_VERSIONS_LIMIT, now = new Date().toISOString() } = {}) {
  const key = datasetVersionKey(dataset);
  const next = { ...(versions || {}) };
  // A reduced version may lack columns that this card uses: all of them are at hand now.
  if (!next[key] || next[key].reduced) next[key] = { dataset: withoutPositions(clone(dataset)), savedAt: now, reduced: false };
  const others = records.filter((record) => record.id !== recordId);
  return { key, versions: pruneVersions(next, [...others, { datasetVersion: key, dependencies }], limit) };
}

/**
 * The data a card was made from: its stored version, or (cards from before versions were kept) the
 * used columns of its input snapshot. Returns { dataset, reduced } or null.
 */
export function creationDataset(record, versions) {
  const version = record?.datasetVersion ? versions?.[record.datasetVersion] : null;
  if (version) return { dataset: withoutPositions(clone(version.dataset)), reduced: Boolean(version.reduced) };
  const snapshot = record?.inputSnapshot?.dataset;
  if (!snapshot?.variables?.length) return null;
  const { revision: _revision, ...rest } = withoutPositions(clone(snapshot));
  return { dataset: { ...rest, revision: 0 }, reduced: true };
}
