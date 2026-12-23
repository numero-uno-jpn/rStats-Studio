// The columns a chart type starts with: by the names people give such columns, else by how well they fit.

const HINTS = {
  before: /前|术前|術前|before|\bpre\b|_pre|baseline|이전|antes|vorher|avant/i,
  after: /後|后|after|\bpost\b|_post|follow|이후|después|nachher|après|depois/i,
  age: /年齢|年龄|나이|연령|\bage\b|edad|alter|âge|idade/i,
  from: /元|起点|出発|(^|[^a-z])from([^a-z]|$)|source|origin|출발|origen|quelle/i,
  to: /先|終点|终点|到着|(^|[^a-z])to([^a-z]|$)|target|dest|도착|destino|ziel/i,
  amount: /人数|件数|频数|頻度|数量|患者数|인원|빈도|건수|amount|(^|[^a-z])(n|count|counts|freq|frequency|people|patients)([^a-z]|$)|anzahl|nombre|effectif|número|numero|quantidade|cantidad/i,
  duration: /期間|期间|追跡|時間|time|months?|days?|weeks?|duration|기간|tiempo|dauer|durée|tempo/i,
  treatment: /処置|治療|介入|曝露|暴露|治疗|暴露|처치|치료|노출|treat|interven|expos|(^|[^a-z])arm([^a-z]|$)|tratamiento|behandlung|traitement|tratamento/i,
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
 * @param slot { kind, hint, optional, two (a column of two groups first) } @param columns those the slot may take @param used ids taken by other slots
 * @param current the id chosen now, kept where it fits @returns the variable
 */
export function columnFor(slot, columns, { rows, used = new Set(), current = '' }) {
  const free = columns.filter(({ id }) => !used.has(id));
  const named = slot.hint && free.find(({ name, label }) => HINTS[slot.hint].test(label || name));
  if (named) return named;
  if (slot.optional) return undefined;
  const fits = ['numeric', 'time'].includes(slot.kind) ? () => true : (variable) => isGrouping(variable, rows);
  const pair = slot.two && free.find((variable) => levelsOf(variable, rows) === 2);
  if (pair) return pair;
  const kept = free.find(({ id }) => id === current);
  if (kept && fits(kept)) return kept;
  const names = free.filter(({ type, role }) => slot.kind === 'any' && (['factor', 'text'].includes(type) || ['nominal', 'ordinal'].includes(role)));
  return names.find(fits) ?? free.find(fits) ?? names[0] ?? kept ?? free[0];
}

/** The column with a different name in every row (IDs), for the types that write the names. */
export const nameColumnFor = (columns, rows) => columns.find((variable) => ['text', 'factor'].includes(variable.type) && rows.length > 1 && levelsOf(variable, rows) === rows.length);

/** The ids a list of columns (slots.columns) starts with: those chosen before that still fit, else the first that do. */
export function columnListFor({ kind, min, start = min, max, two }, columns, { rows, used = new Set(), current = [] }) {
  const kept = current.filter((id) => columns.some((variable) => variable.id === id)).slice(0, max);
  if (kept.length >= Math.max(1, min)) return kept;
  const free = columns.filter((variable) => !used.has(variable.id) && (kind === 'numeric' || (kind === 'any' && ['number', 'integer'].includes(variable.type)) || isGrouping(variable, rows)));
  const ordered = two ? [...free.filter((variable) => levelsOf(variable, rows) === 2), ...free.filter((variable) => levelsOf(variable, rows) !== 2)] : free;
  return ordered.slice(0, start).map(({ id }) => id);
}
