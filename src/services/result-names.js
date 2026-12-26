// The columns of a formula are written v1, v2, … for rStats.js (their position in the data). They are not for the user's eyes:
// a result is shown, and put into words by rStats.js, from a copy with the names of the columns (withColumnNames). What the
// short names in a text saved before that stand for, and x and y of a t-test, is listed beside the text (shortNames).
// The analyses whose text has them, with their formula settings (a record keeps the settings of all analyses).
const FORMULAS = { regression: ['regressionFormula', 'ordinalFormula'], glm: ['glmFormula'], coxph: ['coxFormula'], multivariate: [] };
const nameOf = (variable) => variable.label || variable.name;
const positionsIn = (text) => [...new Set([...String(text).matchAll(/(?<![\p{L}\p{N}_.])v(\d+)(?![\d_.])/gu)].map(([, position]) => Number(position)))].sort((a, b) => a - b);

/** The column that v1, v2, … stand for in a record: Map of position → variable. `text`: where the short names are used. */
export function columnPositions(record, text = '') {
  const { dataset, dependencies } = record?.inputSnapshot ?? {};
  const variables = dataset?.variables ?? [];
  if (dataset?.columnPositions) return new Map(variables.map((variable) => [dataset.columnPositions[variable.id], variable]));
  if (dependencies?.datasetWide !== false) return new Map(variables.map((variable, index) => [index + 1, variable]));
  // Saved before the positions were: the columns are in their order, so they are known when all of them are named.
  const used = positionsIn(text);
  return new Map(used.length === variables.length ? used.map((position, index) => [position, variables[index]]) : []);
}

const SHORT = /(?<![\p{L}\p{N}_.])(after_)?v(\d+)(?![\p{L}\p{N}_.])/gu;
/** The sections whose results have the short names. */
export const hasShortNames = (section) => Object.hasOwn(FORMULAS, section);

/** Map of position → name of the column, for withColumnNames. A category that reads "v3" itself keeps the column v3 short. */
export function columnNames(columns, rows = []) {
  const categories = new Set();
  for (const [, variable] of columns) {
    for (const row of rows) {
      const value = row?.[variable.name];
      if (typeof value === 'string' && /^v\d+$/.test(value)) categories.add(Number(value.slice(1)));
    }
  }
  return new Map([...columns].filter(([position]) => !categories.has(position)).map(([position, variable]) => [position, nameOf(variable)]));
}
/** A copy of a result with the names of the columns in its texts and keys; its numbers are shared, not copied. */
export function withColumnNames(value, names, seen = new Map()) {
  const named = (text) => text.replace(SHORT, (short, after = '', position) => (names.has(Number(position)) ? after + names.get(Number(position)) : short));
  if (typeof value === 'string') return named(value);
  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value) || value instanceof Map || value instanceof Set || value instanceof Date) return value;
  if (seen.has(value)) return seen.get(value);
  if (Array.isArray(value)) {
    if (value.every((item) => item === null || typeof item === 'number') && Object.keys(value).length === value.length) return value;
    const copy = [];
    seen.set(value, copy);
    for (const item of value) copy.push(withColumnNames(item, names, seen));
    // A list can have properties of its own.
    for (const key of Object.keys(value).filter((name) => !/^\d+$/.test(name))) copy[key] = withColumnNames(value[key], names, seen);
    return copy;
  }
  const copy = Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[named(key)] = withColumnNames(value[key], names, seen);
  return copy;
}

/** [{ short, name, id? }] */
export function shortNames(record, text) {
  const { result, options = {}, section = '' } = record;
  if (result?.testInfo && result.groups?.length === 2) return ['x', 'y'].map((short, i) => ({ short, name: String(result.groups[i]) }));
  // Categories against the first one: a row for each, a column for each term.
  if (result?.fn === 'multinom' && result.values?.levels && result.values.columnNames) {
    return [...result.values.levels.slice(1).map((level, i) => ({ short: `[${i + 1},]`, name: String(level) })), ...result.values.columnNames.map((name, j) => ({ short: `[,${j + 1}]`, name: String(name) }))];
  }
  if (!FORMULAS[section]) return [];
  const all = [text ?? '', ...FORMULAS[section].map((key) => (typeof options[key] === 'string' ? options[key] : ''))].join(' ');
  const columns = columnPositions(record, all);
  // after_v5 in a Cox regression: something that changed at the time in that column.
  const changing = section === 'coxph' ? [...columns].filter(([, variable]) => options.coxChangeVariables?.includes(variable.id)).map(([position]) => position) : [];
  return [...positionsIn(all), ...changing].flatMap((position) => { const variable = columns.get(position); return variable ? [{ short: `v${position}`, name: nameOf(variable), id: variable.id }] : []; });
}

/** The names of the columns an analysis used; all of them when that is not known. */
export function usedColumns(record, text) {
  const variables = record.inputSnapshot?.dataset?.variables ?? [];
  const named = shortNames(record, text).map((item) => item.id).filter(Boolean);
  const ids = new Set([...(record.dependencies?.columnIds ?? []), ...named]);
  return (ids.size ? variables.filter((variable) => ids.has(variable.id)) : variables).map(nameOf);
}
