// The names in a result. It is calculated with the names of the columns as formulas write them (formula-words.js); what is shown,
// or put into words by rStats.js, comes from a copy with the names as they are in the data (withPlainNames).
import { formulaName, mentions, plainText } from './formula-words.js';

const nameOf = (variable) => variable.label || variable.name;
const formulaOf = (result) => [result?.formula, result?.fit?.formula, result?.values?.formula].find((formula) => typeof formula === 'string') ?? '';

/** Map of the names in formulas → the columns. */
export const columnsByName = (variables = []) => new Map(variables.map((variable) => [formulaName(variable.name), variable]));
/** The same for the columns of a record. */
export const columnsIn = (record) => columnsByName(record?.inputSnapshot?.dataset?.variables);

/** Whether any of these columns has another name in formulas; otherwise a result has nothing to be written back. */
export const hasEscapedNames = (variables = []) => variables.some(({ name }) => formulaName(name) !== name);

/** A copy of a value with the names of the data in its texts and keys; its numbers are shared, not copied. */
export function withPlainNames(value, seen = new Map()) {
  if (typeof value === 'string') return plainText(value);
  if (value === null || typeof value !== 'object' || ArrayBuffer.isView(value) || value instanceof Map || value instanceof Set || value instanceof Date) return value;
  if (seen.has(value)) return seen.get(value);
  if (Array.isArray(value)) {
    if (value.every((item) => item === null || typeof item === 'number') && Object.keys(value).length === value.length) return value;
    const copy = [];
    seen.set(value, copy);
    for (const item of value) copy.push(withPlainNames(item, seen));
    // A list can have properties of its own.
    for (const key of Object.keys(value).filter((name) => !/^\d+$/.test(name))) copy[key] = withPlainNames(value[key], seen);
    return copy;
  }
  const copy = Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Object.keys(value)) copy[plainText(key)] = withPlainNames(value[key], seen);
  return copy;
}

/** What the short names of rStats.js in a text stand for: [{ short, name }]. */
export function shortNames({ result }) {
  if (result?.testInfo && result.groups?.length === 2) return ['x', 'y'].map((short, i) => ({ short, name: String(result.groups[i]) }));
  // Categories against the first one: a row for each, a column for each term.
  if (result?.fn === 'multinom' && result.values?.levels && result.values.columnNames) {
    return [...result.values.levels.slice(1).map((level, i) => ({ short: `[${i + 1},]`, name: String(level) })), ...result.values.columnNames.map((name, j) => ({ short: `[,${j + 1}]`, name: plainText(name) }))];
  }
  return [];
}

/** The names of the columns an analysis used; all of them when that is not known. */
export function usedColumns(record) {
  const variables = record.inputSnapshot?.dataset?.variables ?? [];
  const formula = formulaOf(record.result);
  const ids = new Set([...(record.dependencies?.columnIds ?? []), ...variables.filter(({ name }) => mentions(formula, formulaName(name))).map(({ id }) => id)]);
  return (ids.size ? variables.filter((variable) => ids.has(variable.id)) : variables).map(nameOf);
}
