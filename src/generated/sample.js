// What a reader of the paper asks about the sample of a model or a scale, and its result does not say: how many clusters there
// were and of what size (mixed models, GEE), and which items were left empty (alpha, omega). Shown below the other tables.
import { withNames } from '../analyses/coefficient-names.js';
import { FEW_CLUSTERS } from '../analyses/table-shared.js';
import { columnsIn } from '../services/result-names.js';

const MIXED = new Set(['lmer', 'glmer', 'glmerNb', 'clmm']);
const SCALES = new Set(['cronbachAlpha', 'omega']);
const isEmpty = (value) => value === null || value === undefined || value === '' || !Number.isFinite(Number(value));

/** How many rows each cluster has: { count, min, median, max }. */
function sizesOf(labels, quantile) {
  const counts = new Map();
  for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1);
  const sizes = [...counts.values()];
  return { count: sizes.length, min: sizes.reduce((least, size) => Math.min(least, size), Infinity), median: quantile(sizes, 0.5), max: sizes.reduce((most, size) => Math.max(most, size), 0) };
}

/** `given`: the arguments of the call. The clusters of the rows that the model used; null where they cannot be told. */
function clustersOf(fn, fit, [, data], quantile) {
  if (fn === 'geeglm') return Array.isArray(fit.clusterIds) ? [{ name: null, ...sizesOf(fit.clusterIds, quantile) }] : null;
  if (!MIXED.has(fn) || !Array.isArray(fit.varCorr) || !data) return null;
  const dropped = new Set((fit.dataUsage?.dropped ?? []).flatMap(({ rows }) => Array.from(rows ?? [])));
  // "clinic:person": a person belongs to a clinic. A group with random effects written apart stands there twice.
  const found = [...new Set(fit.varCorr.map(({ group }) => group))].flatMap((name) => {
    const columns = name.split(':').map((part) => data[part.replace(/^`|`$/g, '')]);
    if (!columns.every(Boolean)) return [];
    return [{ name, ...sizesOf([...columns[0].keys()].filter((i) => !dropped.has(i)).map((i) => columns.map((column) => String(column[i])).join(':')), quantile) }];
  });
  return found.length ? found : null;
}

/** The share of the variance between the clusters, for a linear model whose random effects are intercepts only: with slopes it is not one number. */
function sharesOf(fn, { varCorr, sigma }) {
  if (fn !== 'lmer' || !varCorr?.length || !(sigma > 0) || varCorr.some(({ columns }) => columns.length !== 1 || columns[0] !== '(Intercept)')) return null;
  const total = varCorr.reduce((sum, { sd: [sd] }) => sum + sd ** 2, sigma ** 2);
  return Object.fromEntries(varCorr.map(({ group, sd: [sd] }) => [group, sd ** 2 / total]));
}

/** Kept in the result as plain values; undefined for a function without it. `columns`: the chosen items; `rows`: all rows of the analysis. */
export function sampleOf(fn, fit, given, { columns, rows, quantile }) {
  if (SCALES.has(fn) && columns?.length) {
    const items = columns.map((variable) => ({ name: variable.label || variable.name, missing: rows.filter((row) => isEmpty(row[variable.name])).length }));
    return { items, total: rows.length, complete: rows.filter((row) => columns.every(({ name }) => !isEmpty(row[name]))).length, pairwise: fn === 'omega' };
  }
  const clusters = given ? clustersOf(fn, fit, given, quantile) : null;
  return clusters ? { clusters, shares: sharesOf(fn, fit), gee: fn === 'geeglm' } : undefined;
}

export function sampleTables(record, { T, format }) {
  const { sample } = record.result;
  if (sample?.items) {
    const { items, total, complete, pairwise } = sample;
    return [{
      id: 'items', title: T('itemsMissing'),
      columns: [{ key: 'name', label: T('scaleItem'), type: 'text' }, { key: 'n', label: 'n', type: 'integer' }, { key: 'missing', label: T('missingHere'), type: 'integer' }, { key: 'share', label: T('missingShare'), type: 'number' }],
      rows: items.map(({ name, missing }) => ({ name, n: total - missing, missing, share: total ? `${format.number((100 * missing) / total, 1)}%` : '' })),
      notes: [T('itemsComplete', { n: complete, total }), total > complete ? T(pairwise ? 'itemsPairwise' : 'itemsLeftOut') : '', T('itemsOneDimension')],
    }];
  }
  if (!sample?.clusters) return [];
  const { clusters, shares, gee } = sample;
  const names = columnsIn(record);
  const few = clusters.map(({ count }) => count).filter((count) => count < FEW_CLUSTERS);
  return [{
    id: 'clusters', title: T('clusters'),
    columns: [
      { key: 'name', label: T('clusterBy'), type: 'text' }, { key: 'count', label: T('clusterCount'), type: 'integer' },
      ...['min', 'median', 'max'].map((key) => ({ key, label: T(`clusterSize.${key}`), type: key === 'median' ? 'number' : 'integer' })),
      ...(shares ? [{ key: 'share', label: T('clusterShare'), type: 'ratio' }] : []),
    ],
    rows: clusters.map(({ name, median, ...sizes }) => ({ name: name === null ? T('clusterUnit') : name.split(':').map((part) => withNames(part, names)).join(' : '), ...sizes, median: format.number(median, Number.isInteger(median) ? 0 : 1), share: shares?.[name] })),
    notes: [shares ? T('clusterShareNote') : '', gee && few.length ? T('fewClusters', { n: few[0] }) : '', gee ? T('geeMissing') : ''],
  }];
}
