// The order of the categories of the factors in a model, kept as the analyses read it: a list per column ID (`list`) or the
// JSON text {"group":["a","b"]} by formula name (`json`). Only what differs from the data's own order is kept.
// The category the others are compared with is the first one, or another one of its own: { order: ["a","b","c"], base: "b" },
// or { base: "b" } in the data's own order. The engine takes the first category as the reference, so it is given that one
// first; tables and figures that show every category keep the order (modelOrder).

const isEntry = (kept) => Boolean(kept) && typeof kept === 'object' && !Array.isArray(kept);
const splitOrder = (text) => String(text).split(',').map((part) => part.trim());

/**
 * One order of the `list` format. Until 0.3.0 it was the text "a,b,c", in which a category with a comma in its name cannot
 * be told from two: `own` (the categories of the data) decides.
 */
export function readOrder(kept, own = []) {
  if (isEntry(kept)) return Array.isArray(kept.order) ? kept.order.map(String) : own;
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
    return Object.fromEntries(Object.entries(value ?? {}).filter(([, kept]) => isEntry(kept) || (Array.isArray(kept) ? kept.length : String(kept).trim()))
      .map(([key, kept]) => [key, Array.isArray(kept) || isEntry(kept) ? kept : !ownOf ? splitOrder(kept) : ownOf(key) ? readOrder(kept, ownOf(key)) : kept]));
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
export function shownOrder(kept, own) {
  const order = isEntry(kept) ? kept.order : kept;
  return Array.isArray(order) ? [...order.filter((level) => own.includes(level)), ...own.filter((level) => !order.includes(level))] : own;
}
/** The category the others are compared with: the chosen one while the data have it, else the first. */
export function baseOf(kept, own) {
  const order = shownOrder(kept, own);
  return isEntry(kept) && order.includes(kept.base) ? kept.base : order[0];
}
/**
 * What a model needs: { levels, shown }. `levels`: the categories for the engine, the reference first; `shown`: the order for
 * tables and figures where it is another one, else null. `compares`: false for contrasts without a reference category.
 */
export function modelOrder(kept, own, compares = true) {
  const order = shownOrder(kept, own);
  const base = compares ? baseOf(kept, own) : order[0];
  return base === order[0] ? { levels: order, shown: null } : { levels: [base, ...order.filter((level) => level !== base)], shown: order };
}
/** Orders by name without their references, for columns that are not in the model. */
export const plainOrders = (orders) => Object.fromEntries(Object.entries(orders).flatMap(([key, kept]) => (!isEntry(kept) ? [[key, kept]] : kept.order ? [[key, kept.order]] : [])));
/** `orders` with the order and the reference of `key`; the entry goes away when both are the data's own. */
export function withOrder(orders, key, levels, own, base = levels[0]) {
  const { [key]: _, ...rest } = orders;
  const same = levels.join('\u0000') === own.join('\u0000');
  if (base !== levels[0]) return { ...rest, [key]: { ...(same ? {} : { order: levels }), base } };
  return same ? rest : { ...rest, [key]: levels };
}
