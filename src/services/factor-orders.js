// The order of the categories of the factors in a model, kept as the analyses read it: a list per column ID (`list`) or the
// JSON text {"v2":["a","b"]} by formula name (`json`). Only an order that differs from the data's own is kept.
import { orderedLevels } from './data-definitions.js';

const splitOrder = (text) => String(text).split(',').map((part) => part.trim());

/**
 * One order of the `list` format. Until 0.3.0 it was the text "a,b,c", in which a category with a comma in its name cannot
 * be told from two: `own` (the categories of the data) decides.
 */
export function readOrder(kept, own = []) {
  if (Array.isArray(kept)) return kept.map(String);
  const parts = splitOrder(kept ?? '');
  if (parts.every((part) => own.includes(part))) return parts;
  const byLength = own.slice().sort((a, b) => b.length - a.length);
  const found = [];
  let rest = String(kept ?? '');
  while (rest.trim()) {
    const level = byLength.find((name) => [name, name.trim()].some((form) => form && rest.trimStart().startsWith(form) && /^\s*(,|$)/.test(rest.trimStart().slice(form.length))));
    const text = rest.trimStart();
    const length = level === undefined ? (text.indexOf(',') < 0 ? text.length : text.indexOf(',')) : text.startsWith(level) ? level.length : level.trim().length;
    found.push(level ?? text.slice(0, length).trim());
    rest = text.slice(length).trimStart().replace(/^,/, '');
  }
  return found.every((level) => !own.includes(level)) ? parts : found;
}

/** `ownOf`: the categories of a column (by key), for the orders kept as text; one it does not know stays as it is kept. */
export function readOrders(value, format, ownOf = null) {
  if (format === 'list') {
    return Object.fromEntries(Object.entries(value ?? {}).filter(([, kept]) => (Array.isArray(kept) ? kept.length : String(kept).trim()))
      .map(([key, kept]) => [key, Array.isArray(kept) ? kept : !ownOf ? splitOrder(kept) : ownOf(key) ? readOrder(kept, ownOf(key)) : kept]));
  }
  const text = String(value ?? '').trim();
  if (!text) return {};
  try { const parsed = JSON.parse(text); return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null; } catch { return null; }
}
export function writeOrders(orders, format, empty = '') {
  if (format === 'list') return { ...orders };
  return Object.keys(orders).length ? JSON.stringify(orders) : empty;
}
/** The order of a factor: the kept one completed with the categories it lacks, or that of the data. For the form and the run. */
export const shownOrder = (kept, own) => (Array.isArray(kept) ? [...kept.filter((level) => own.includes(level)), ...own.filter((level) => !kept.includes(level))] : own);
/** `orders` with the order of `key`; the entry goes away when it is the data's own order. */
export function withOrder(orders, key, levels, own) {
  const { [key]: _, ...rest } = orders;
  return levels.join('\u0000') === own.join('\u0000') ? rest : { ...rest, [key]: levels };
}
/**
 * The order the linear and generalized linear models take when none is kept: the one defined for the column, numbers by
 * size, and words without a defined order by their characters (as rStats.js sorts them), whatever comes first in the data.
 */
export function modelOrder(variable, values) {
  const levels = orderedLevels(variable, values);
  return variable.levels?.length || ['number', 'integer'].includes(variable.type) ? levels : levels.slice().sort();
}
