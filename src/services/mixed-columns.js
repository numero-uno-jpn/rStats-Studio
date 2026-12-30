// Columns of text that are numbers with some words among them ("not measured"): the import offers to read them as numbers.
import { defaultNumericRole } from './column-role.js';
import { convertedDefinitions } from './data-definitions.js';
import { numberReader } from './transforms/number-text.js';

const isEmpty = (value) => value === null || value === undefined || String(value).trim() === '';

/** [{ id, name, count, examples }] of the columns where at least half of the values are numbers and `count` are not. */
export function mixedColumns({ variables, rows }) {
  return variables.flatMap(({ id, name, label, type }) => {
    if (type !== 'text') return [];
    const values = rows.map((row) => row[name]).filter((value) => !isEmpty(value));
    const read = numberReader(values);
    const words = values.filter((value) => read(value) === null);
    if (!words.length || words.length > values.length / 2) return [];
    return [{ id, name: label || name, count: words.length, examples: [...new Set(words.map((value) => String(value).trim()))] }];
  });
}

/** The data with these columns as numbers; what is not a number is missing. */
export function withNumbers(dataset, ids) {
  const read = new Map();
  const variables = dataset.variables.map((variable) => {
    if (!ids.includes(variable.id)) return variable;
    const before = dataset.rows.map((row) => row[variable.name]);
    const convert = numberReader(before);
    const values = before.map(convert);
    read.set(variable.name, values);
    const type = values.every((value) => value === null || Number.isInteger(value)) ? 'integer' : 'number';
    const role = ['id', 'ordinal'].includes(variable.role) ? variable.role : defaultNumericRole(values);
    return { ...convertedDefinitions(variable, before, convert, true), type, role };
  });
  if (!read.size) return dataset;
  const rows = dataset.rows.map((row, index) => ({ ...row, ...Object.fromEntries([...read].map(([name, values]) => [name, values[index]])) }));
  return { ...dataset, variables, rows };
}
