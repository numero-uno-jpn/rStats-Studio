// The columns a chart type starts with: by the names people give such columns, else by how well they fit.

const HINTS = {
  before: /前|术前|術前|before|\bpre\b|_pre|baseline|이전|antes|vorher|avant/i,
  after: /後|后|after|\bpost\b|_post|follow|이후|después|nachher|après|depois/i,
  age: /年齢|年龄|나이|연령|\bage\b|edad|alter|âge|idade/i,
  sex: /性別|性别|성별|\bsex\b|gender|sexo|geschlecht|sexe/i,
};

const levelsOf = (variable, rows) => new Set(rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String)).size;

/** Whether a column sorts the rows into groups (names that differ in every row do not). */
export function isGrouping(variable, rows) {
  const levels = levelsOf(variable, rows);
  return levels >= 2 && levels <= Math.max(2, Math.min(40, rows.length / 2));
}

/**
 * The column for a slot (charts/chart-kinds.js), or undefined.
 * @param slot { kind, hint, optional } @param columns those the slot may take @param used ids taken by other slots
 * @param current the id chosen now, kept where it fits @returns the variable
 */
export function columnFor(slot, columns, { rows, used = new Set(), current = '' }) {
  const free = columns.filter(({ id }) => !used.has(id));
  const named = slot.hint && free.find(({ name, label }) => HINTS[slot.hint].test(label || name));
  if (named) return named;
  if (slot.optional) return undefined;
  const fits = slot.kind === 'numeric' ? () => true : (variable) => isGrouping(variable, rows);
  const kept = free.find(({ id }) => id === current);
  if (kept && fits(kept)) return kept;
  const names = free.filter(({ type, role }) => slot.kind === 'any' && (['factor', 'text'].includes(type) || ['nominal', 'ordinal'].includes(role)));
  return names.find(fits) ?? free.find(fits) ?? kept ?? free[0];
}
