// What the short names in rStats.js's text stand for: the columns of a formula are written v1, v2, … there (their position
// in the data), the two samples of a t-test x and y. The text itself stays as rStats.js wrote it.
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
