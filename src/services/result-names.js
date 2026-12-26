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
/** Whether a result has the short names: by its section; the multiple correspondence analysis has the names themselves. */
export const hasShortNames = (section, result) => Object.hasOwn(FORMULAS, section) && result?.kind !== 'multivariate-mca';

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
/** The categories of the columns, by position: rStats.js writes the coefficient of "new" in v2 as v2new. */
export function columnLevels(columns, rows) {
  return new Map([...columns].map(([position, { name }]) => [position, [...new Set(rows.map((row) => row?.[name]).filter((value) => typeof value === 'string' && /^\p{L}/u.test(value)))].sort((a, b) => b.length - a.length)]));
}
const JOINED = /(?<![\p{L}\p{N}_.])v(\d+)(?=\p{L})/gu;
/** A copy of a result with the names of the columns in its texts and keys; its numbers are shared, not copied. */
export function withColumnNames(value, names, { levels, seen = new Map() } = {}) {
  const next = (item) => withColumnNames(item, names, { levels, seen });
  // v2new → group=new, only where "new" is a category of that column.
  const joined = (text) => (levels ? text.replace(JOINED, (short, position, offset) => {
    const rest = text.slice(offset + short.length);
    const level = levels.get(Number(position))?.find((item) => rest.startsWith(item) && !/^[\p{L}\p{N}_.]/u.test(rest.slice(item.length)));
    return level !== undefined && names.has(Number(position)) ? `${names.get(Number(position))}=` : short;
  }) : text);
  const named = (text) => joined(text).replace(SHORT, (short, after = '', position) => (names.has(Number(position)) ? after + names.get(Number(position)) : short));
  if (typeof value === 'string') return named(value);
  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value) || value instanceof Map || value instanceof Set || value instanceof Date) return value;
  if (seen.has(value)) return seen.get(value);
  if (Array.isArray(value)) {
    if (value.every((item) => item === null || typeof item === 'number') && Object.keys(value).length === value.length) return value;
    const copy = [];
    seen.set(value, copy);
    for (const item of value) copy.push(next(item));
    // A list can have properties of its own.
    for (const key of Object.keys(value).filter((name) => !/^\d+$/.test(name))) copy[key] = next(value[key]);
    return copy;
  }
  const copy = Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[named(key)] = next(value[key]);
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
  // Saved before the names were in it: v1, v2, … were the chosen columns in their order.
  if (result?.kind === 'multivariate-mca') {
    if (!result.values?.colnames?.every((name) => /^v\d+$/.test(name))) return [];
    const variables = record.inputSnapshot?.dataset?.variables ?? [];
    return [...new Set([...(options.multivariateMcaVariables ?? []), ...(options.multivariateMcaSupplementary ?? [])])].flatMap((id, i) => { const variable = variables.find((item) => item.id === id); return variable ? [{ short: `v${i + 1}`, name: nameOf(variable), id }] : []; });
  }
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
