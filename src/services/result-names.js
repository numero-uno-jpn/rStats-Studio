// What the short names in rStats.js's text stand for: the columns of a formula are written v1, v2, … there (their position
// in the data), the two samples of a t-test x and y. The text itself stays as rStats.js wrote it.
// The analyses whose text has them, with their formula settings (a record keeps the settings of all analyses).
const FORMULAS = { regression: ['regressionFormula', 'ordinalFormula'], glm: ['glmFormula'], coxph: ['coxFormula'], multivariate: [] };
const nameOf = (variable) => variable.label || variable.name;

/** [{ short, name, id? }] */
export function shortNames(record, text) {
  const { result, options = {}, section = '', inputSnapshot } = record;
  if (result?.testInfo && result.groups?.length === 2) return ['x', 'y'].map((short, i) => ({ short, name: String(result.groups[i]) }));
  // Categories against the first one: a row for each, a column for each term.
  if (result?.fn === 'multinom' && result.values?.levels && result.values.columnNames) {
    return [...result.values.levels.slice(1).map((level, i) => ({ short: `[${i + 1},]`, name: String(level) })), ...result.values.columnNames.map((name, j) => ({ short: `[,${j + 1}]`, name: String(name) }))];
  }
  if (!FORMULAS[section]) return [];
  const all = [text ?? '', ...FORMULAS[section].map((key) => (typeof options[key] === 'string' ? options[key] : ''))].join(' ');
  const used = new Set([...all.matchAll(/(?<![\p{L}\p{N}_.])v(\d+)(?![\d_.])/gu)].map(([, position]) => Number(position)));
  return [...used].sort((a, b) => a - b).flatMap((position) => { const variable = inputSnapshot?.dataset?.variables?.[position - 1]; return variable ? [{ short: `v${position}`, name: nameOf(variable), id: variable.id }] : []; });
}

/** The names of the columns an analysis used; all of them when that is not known. */
export function usedColumns(record, text) {
  const variables = record.inputSnapshot?.dataset?.variables ?? [];
  const named = shortNames(record, text).map((item) => item.id).filter(Boolean);
  const ids = new Set([...(record.dependencies?.columnIds ?? []), ...named]);
  return (ids.size ? variables.filter((variable) => ids.has(variable.id)) : variables).map(nameOf);
}
