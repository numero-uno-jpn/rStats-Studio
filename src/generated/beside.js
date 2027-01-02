// Intervals beside a generated result that has none of its own: of the sensitivity and the like at the cut-offs of a ROC
// curve (coords), and of the change of the shares (mcnemarTest). Kept in the result as plain values, and shown as tables below it.
import { percent } from '../analyses/table-shared.js';
import { pairedShareTable, pairedShares } from '../services/paired-share.js';

export const BESIDE = new Set(['coords', 'mcnemarTest']);
const MOST_CUTOFFS = 200; // as many rows as a table shows (analyses/auto-tables/blocks.js)
const MEASURES = [['sensitivity', 'tp', 'fn'], ['specificity', 'tn', 'fp'], ['ppv', 'tp', 'fp'], ['npv', 'tn', 'fn']];

/** The exact interval of every share that is a count of a count. A point read off between two points of the curve has none. */
function cutoffsOf(value, { binomTest }, confLevel) {
  const all = Array.from(value.threshold, (_, i) => i);
  const whole = all.filter((i) => ['tp', 'fn', 'tn', 'fp'].every((key) => Number.isInteger(value[key][i])));
  // Everybody, or nobody, counted as positive is no cut-off.
  const finite = whole.filter((i) => Number.isFinite(value.threshold[i]));
  const rows = finite.slice(0, MOST_CUTOFFS).map((i) => ({
    threshold: value.threshold[i],
    ...Object.fromEntries(MEASURES.map(([name, hits, misses]) => {
      const n = value[hits][i] + value[misses][i];
      if (!n) return [name, null];
      const { estimate, confInt } = binomTest(value[hits][i], n, { confLevel });
      return [name, { estimate, confInt: [...confInt] }];
    })),
  }));
  return { confLevel, rows, total: finite.length, between: all.length - whole.length };
}

const isBlank = (value) => value === null || value === undefined || value === '' || Number.isNaN(value);
/** The square table of two columns, or the one that was given. `names`: of the chosen columns. */
function changesOf([x, y, options], names, confLevel, pairedPropDiffCI) {
  if (Array.isArray(x?.[0])) {
    const shares = pairedShares(x.map((row) => Array.from(row)), names.length === x.length ? names : x.map((_, i) => i + 1), confLevel, pairedPropDiffCI);
    return shares && { ...shares, table: true };
  }
  if (!x?.length || x.length !== y?.length) return null;
  const pairs = Array.from(x, (value, i) => [value, y[i]]).filter((pair) => !pair.some(isBlank));
  const found = new Set(pairs.flat().map(String));
  const order = [options?.levels?.x, options?.levels?.y].filter(Array.isArray).flat().map(String);
  const levels = [...new Set([...order.filter((level) => found.has(level)), ...[...found].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))])];
  const at = new Map(levels.map((level, i) => [level, i]));
  const counts = levels.map(() => levels.map(() => 0));
  for (const [first, second] of pairs) counts[at.get(String(first))][at.get(String(second))] += 1;
  const shares = pairedShares(counts, levels, confLevel, pairedPropDiffCI);
  return shares && { ...shares, columns: names };
}

/** `given`: the arguments of the call; `names`: of the chosen columns, in their order. Undefined for the other functions. */
export function besideOf(fn, value, given, { names = [], level, tests }) {
  if (fn === 'coords') return { cutoffs: cutoffsOf(value, tests, level) };
  if (fn !== 'mcnemarTest') return undefined;
  const changes = changesOf(given, names, level, tests.pairedPropDiffCI);
  return changes ? { changes } : undefined;
}

export function besideTables(record, { T }) {
  const { beside } = record.result;
  const level = (value) => percent(value, record.tableLocale);
  if (beside?.changes) {
    const { columns, table } = beside.changes;
    const [first, second] = !table && columns?.length === 2 && columns[0] !== columns[1] ? columns : [T('pairedFirst'), T('pairedSecond')];
    return [pairedShareTable(beside.changes, { first, second, corrected: /continuity correction/.test(record.result.values?.method) }, { T, level })];
  }
  if (!beside?.cutoffs) return [];
  const { confLevel, rows, total, between } = beside.cutoffs;
  const notes = [T('cutoffsMethod'), T('cutoffsFixed'), between ? T('cutoffsBetween', { n: between }) : '', total > rows.length ? T('moreRows', { shown: rows.length, n: total }) : ''];
  if (!rows.length) return [];
  return [{
    id: 'cutoffs', title: T('cutoffsOf'),
    columns: [
      { key: 'threshold', label: T('cutoffValue'), type: 'number' },
      ...MEASURES.flatMap(([name]) => [{ key: name, label: T(`accuracy.${name}`), type: 'ratio' }, { key: `${name}Interval`, label: `${T(`accuracy.${name}`)}: ${T('ci', { level: level(confLevel) })}`, type: 'interval' }]),
    ],
    rows: rows.map(({ threshold, ...shares }) => ({
      threshold, unit: 0.5,
      ...Object.fromEntries(MEASURES.flatMap(([name]) => [[name, shares[name]?.estimate ?? null], [`${name}Interval`, shares[name]?.confInt ?? null]])),
    })),
    notes,
  }];
}
