// The mini distribution of a column and its basic statistics (rStats.js), for the worksheet header, the data overview and
// the column pickers. columnDistribution() keeps the results while the data stay the same: a list of many columns draws
// and explains each one from one calculation.
import { toRaw } from 'vue';
import { valuesInUse } from './data-definitions.js';
import { loadRStats, summarize } from './rstats.js';
import { buildFrequencyTable, categoryLevels, orderedPosition, orderFrequencyRows } from './frequencies.js';
import { distributionKind } from './mini-distribution.js';

/**
 * The bars of a mini histogram: how many values are in each of up to 10 equal parts of their range. Only a small picture, made
 * for speed (the user's decisions, 2026-12-27 and, for the 10, 2026-12-30); the charts and the statistics come from rStats.js.
 */
export function quickBars(numbers) {
  let low = Infinity;
  let high = -Infinity;
  let whole = true;
  for (const value of numbers) {
    if (value < low) low = value;
    if (value > high) high = value;
    whole &&= Number.isSafeInteger(value); // beyond that they cannot be counted one by one
  }
  const wanted = Math.min(10, Math.ceil(Math.log2(numbers.length)) + 1);
  // Whole numbers: each part holds as many of them as the others, else some bars would be too high.
  const step = whole ? Math.max(1, Math.ceil((high - low + 1) / wanted)) : 0;
  const parts = whole ? Math.max(1, Math.ceil((high - low + 1) / step)) : high > low ? wanted : 1;
  const width = whole ? step : (high - low) / parts || 1;
  const counts = new Array(parts).fill(0);
  for (const value of numbers) counts[Math.min(parts - 1, Math.floor((value - low) / width))] += 1;
  return counts.map((count) => ({ count, position: null }));
}

/** { status: 'ready' | 'empty', bars, stats, rows (the frequencies, of categories) }; stats.kind is 'numeric' or 'categorical'. */
export async function distributionOf({ values, kind, frequencyRows = null, variable = null }) {
  if (kind === 'categorical') {
    let rows = frequencyRows;
    let missing = null;
    if (!Array.isArray(rows)) {
      const api = await loadRStats();
      ({ rows, missing } = buildFrequencyTable(values, api.core.table));
    }
    const sorted = rows.slice().sort((a, b) => b.count - a.count);
    // Ordered categories (a defined order, or an ordinal column) in their order; others by count.
    const levels = categoryLevels(variable, values);
    const ordinal = variable?.role === 'ordinal';
    const shown = (levels ? orderFrequencyRows(rows, levels) : sorted).slice(0, 12);
    const bars = shown.map((row, index) => ({ ...row, position: ordinal ? orderedPosition(index, shown.length) : null }));
    const n = rows.reduce((total, row) => total + (Number(row.count) || 0), 0);
    return { status: bars.length ? 'ready' : 'empty', bars, stats: { kind: 'categorical', n, missing, levels: rows.length, top: sorted.slice(0, 5) }, rows };
  }
  const numbers = values.map((value) => (value === null || value === undefined || value === '' ? NaN : Number(value))).filter(Number.isFinite);
  if (!numbers.length) return { status: 'empty', bars: [], stats: null };
  const api = await loadRStats();
  return { status: 'ready', bars: quickBars(numbers), stats: { kind: 'numeric', ...summarize(values, api.core) } };
}

// One column after another, with a turn for the page between them: many columns of large data would hold it up.
let last = Promise.resolve();
function inTurn(calculate) {
  const result = last.then(() => new Promise((resolve) => { setTimeout(resolve, 0); })).then(calculate);
  last = result.catch(() => {});
  return result;
}

const kept = new WeakMap(); // rows → { revision, columns: Map }
/** The distribution of a column of a dataset, calculated once per state of the data. */
export function columnDistribution(dataset, variable) {
  const kind = distributionKind(variable);
  if (!kind) return Promise.resolve({ status: 'none', bars: [], stats: null });
  const rows = toRaw(dataset.rows);
  let entry = kept.get(rows);
  if (!entry || entry.revision !== dataset.revision) kept.set(rows, (entry = { revision: dataset.revision, columns: new Map() }));
  const key = JSON.stringify([variable.id, variable.name, variable.type, variable.role, variable.levels, variable.missingCodes, variable.missingRange]);
  if (!entry.columns.has(key)) {
    const { columns } = entry;
    columns.set(key, inTurn(() => distributionOf({ values: valuesInUse(variable, rows), kind, variable })).catch((error) => { columns.delete(key); throw error; }));
  }
  return entry.columns.get(key);
}

/** The basic statistics as lines of text. t: the translator of i18n/messages.js. */
export function statisticsLines(stats, t, locale) {
  const number = (value) => (Number.isFinite(value) ? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value) : '—');
  if (stats?.kind === 'numeric') {
    return [
      `${t('n')} ${stats.n} · ${t('missing')} ${stats.missing}`,
      `${t('mean')} ${number(stats.mean)} · ${t('sd')} ${number(stats.sd)}`,
      `${t('min')} ${number(stats.min)} · ${t('median')} ${number(stats.median)} · ${t('max')} ${number(stats.max)}`,
    ];
  }
  if (stats?.kind === 'categorical') {
    return [
      [`${t('n')} ${stats.n}`, stats.missing === null ? null : `${t('missing')} ${stats.missing}`, `${t('unique')} ${stats.levels}`].filter(Boolean).join(' · '),
      ...stats.top.map((row) => `${row.level}: ${row.count} (${number(stats.n ? (row.count / stats.n) * 100 : NaN)}%)`),
    ];
  }
  return [];
}
