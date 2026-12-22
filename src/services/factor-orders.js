// The order of the categories of the factors in a model, kept as the analyses read it: "a,b,c" per column ID (`list`) or the
// JSON text {"v2":["a","b"]} by formula name (`json`). Only an order that differs from the data's own is kept.
export function readOrders(value, format) {
  if (format === 'list') return Object.fromEntries(Object.entries(value ?? {}).filter(([, text]) => String(text).trim()).map(([key, text]) => [key, String(text).split(',').map((part) => part.trim())]));
  const text = String(value ?? '').trim();
  if (!text) return {};
  try { const parsed = JSON.parse(text); return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null; } catch { return null; }
}
export function writeOrders(orders, format, empty = '') {
  if (format === 'list') return Object.fromEntries(Object.entries(orders).map(([key, levels]) => [key, levels.join(',')]));
  return Object.keys(orders).length ? JSON.stringify(orders) : empty;
}
/** The order shown for a factor: the kept one completed with the categories it lacks, or that of the data. */
export const shownOrder = (kept, own) => (Array.isArray(kept) ? [...kept.filter((level) => own.includes(level)), ...own.filter((level) => !kept.includes(level))] : own);
/** `orders` with the order of `key`; the entry goes away when it is the data's own order. */
export function withOrder(orders, key, levels, own) {
  const { [key]: _, ...rest } = orders;
  return levels.join('\u0000') === own.join('\u0000') ? rest : { ...rest, [key]: levels };
}
