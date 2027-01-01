// Data pasted as text (docs/UI_SPECIFICATION.ja.md §77): which of CSV, TSV, JSON and YAML it is, and JSON or YAML as a table.
// The table has the form of the file readers, so that the rest of the import is the same (services/rstats-io.js).
import { limitsOf } from './limits.js';
import { readYaml } from './yaml.js';

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isCell = (value) => value === null || typeof value !== 'object';
const isBlank = (value) => value === null || value === undefined;

/** The number of cells in each of the first lines. A separator or a line break in quotes is part of a cell. */
function cellCounts(text, separator, limit = 50) {
  const counts = [];
  let cells = 1;
  let quoted = false;
  let empty = true;
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    if (!quoted && char === '\n') {
      if (!empty) counts.push(cells);
      if (counts.length >= limit) return counts;
      cells = 1;
      empty = true;
    } else {
      if (!quoted && char === separator) cells += 1;
      if (char !== '\r') empty = false;
    }
  }
  if (!empty) counts.push(cells);
  return counts;
}

/** What separates the columns: the one that is in every line, or else (unless `everywhere`) in the first; null for a single column. */
export function separatorOf(text, { everywhere: strict = false } = {}) {
  const found = ['\t', ',', ';'].map((separator) => {
    const counts = cellCounts(text, separator);
    return { separator, first: counts[0] ?? 1, least: limitsOf(counts)[0], even: new Set(counts).size === 1 };
  });
  const everywhere = found.filter(({ least }) => least > 1);
  // "1,5;2,5": both are in every line, but the header tells how many columns there are.
  const [best] = everywhere.sort((a, b) => b.even - a.even || b.first - a.first);
  if (strict) return best?.separator ?? null;
  return (best ?? found.filter(({ first }) => first > 1).sort((a, b) => b.first - a.first)[0])?.separator ?? null;
}

/** JSON, also one object in each line (JSON Lines); undefined when it is not JSON. */
export function parseJson(text) {
  const source = text.replace(/^\uFEFF/, '').trim();
  try { return JSON.parse(source); } catch { /* perhaps one in each line */ }
  try { return source.split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line)); } catch { return undefined; }
}
// { or [ followed by what JSON can have there: "[mg],dose" is the header of a CSV.
const LOOKS_LIKE_JSON = /^\uFEFF?\s*(\{\s*["}]|\[\s*[[{"\]])/;

/** A nested object as columns "a.b"; a list in a cell as its text. */
function flat(record, prefix = '') {
  return Object.entries(record).flatMap(([key, value]) => {
    if (isObject(value)) return flat(value, `${prefix}${key}.`);
    return [[prefix + key, Array.isArray(value) ? JSON.stringify(value) : value]];
  });
}

function fromRecords(records) {
  const rows = records.map((record) => new Map(flat(record)));
  const names = [...new Set(rows.flatMap((row) => [...row.keys()]))];
  return names.length ? { names, rows: rows.map((row) => names.map((name) => row.get(name) ?? null)) } : null;
}

function fromLists(lists, header) {
  const first = header ?? lists[0];
  const named = Boolean(header) || (lists.length > 1 && first.every((name) => typeof name === 'string'));
  const width = limitsOf([0, first.length], lists.map((list) => list.length))[1];
  const body = !header && named ? lists.slice(1) : lists;
  const cell = (value) => (value && typeof value === 'object' ? JSON.stringify(value) : value ?? null);
  return width ? {
    names: Array.from({ length: width }, (_, index) => (named && !isBlank(first[index]) ? String(first[index]) : `V${index + 1}`)),
    rows: body.map((list) => Array.from({ length: width }, (_, index) => cell(list[index]))),
  } : null;
}

/** The names, rows and what is said of the columns in any of the usual ways to write a table as JSON; null when it is none. */
function tableIn(value, depth = 0) {
  if (Array.isArray(value)) {
    if (!value.length) return null;
    if (value.every(isObject)) return fromRecords(value);
    return value.every(Array.isArray) ? fromLists(value) : null;
  }
  if (!isObject(value)) return null;
  const { columns, rows, data } = value;
  // The file of "Export to a text file" (services/text-export.js).
  if (Array.isArray(columns) && columns.length && columns.every((column) => isObject(column) && typeof column.name === 'string') && Array.isArray(rows) && rows.every(isObject)) {
    return {
      name: typeof value.name === 'string' ? value.name : '',
      names: columns.map(({ name }) => name),
      rows: rows.map((row) => columns.map(({ name }) => (Object.hasOwn(row, name) ? row[name] : null))),
      described: columns,
      rowNames: Array.isArray(value.rowNames) && value.rowNames.length === rows.length ? value.rowNames : null,
    };
  }
  // { columns: ["a", "b"], data: [[1, 2], …] }
  if (Array.isArray(columns) && columns.every((name) => typeof name === 'string') && Array.isArray(data) && data.length && data.every(Array.isArray)) return fromLists(data, columns);
  const entries = Object.entries(value);
  if (!entries.length) return null;
  // { a: [1, 2], b: [3, 4] }
  if (entries.every(([, column]) => Array.isArray(column) && column.length === entries[0][1].length && column.every(isCell))) {
    return { names: entries.map(([name]) => name), rows: entries[0][1].map((_, index) => entries.map(([, column]) => column[index] ?? null)) };
  }
  // { a: { "0": 1, "1": 2 }, b: { … } }: the same keys in every column.
  const keys = isObject(entries[0][1]) ? Object.keys(entries[0][1]) : [];
  const hasSameKeys = (column) => isObject(column) && Object.keys(column).length === keys.length && keys.every((key) => Object.hasOwn(column, key) && isCell(column[key]));
  if (keys.length && entries.every(([, column]) => hasSameKeys(column))) {
    return { names: entries.map(([name]) => name), rows: keys.map((key) => entries.map(([, column]) => column[key] ?? null)) };
  }
  // { "data": [ … ], "total": 12 }: the only table in it.
  if (depth) return null;
  const inside = entries.map(([, item]) => (Array.isArray(item) ? tableIn(item, depth + 1) : null)).filter(Boolean);
  return inside.length === 1 ? inside[0] : null;
}

const NON_FINITE = { Infinity, '-Infinity': -Infinity, NaN };
const TYPES = ['number', 'integer', 'factor', 'text'];
const ROLES = ['id', 'nominal', 'ordinal', 'continuous'];

/** What the file says of a column, as far as it fits the values. */
function definitions(column, numeric) {
  const type = TYPES.includes(column.type) && (numeric || ['factor', 'text'].includes(column.type)) ? column.type : null;
  const isNumber = type ? ['number', 'integer'].includes(type) : numeric;
  const role = ROLES.includes(column.measurementLevel) && (isNumber || column.measurementLevel !== 'continuous') ? column.measurementLevel : null;
  const { missingRange: range } = column;
  return {
    ...(typeof column.label === 'string' && column.label && { label: column.label }),
    ...(type && { type }),
    ...(role && { role }),
    ...(Array.isArray(column.levels) && column.levels.length && { levels: [...new Set(column.levels.map(String))] }),
    ...(Array.isArray(column.missingValues) && column.missingValues.length && { missingCodes: column.missingValues.map(String) }),
    ...(isObject(range) && Number.isFinite(range.low) && Number.isFinite(range.high) && { missingRange: { low: range.low, high: range.high } }),
    ...(column.notUsed === true && { excluded: true }),
    ...(['date', 'datetime', 'time'].includes(column.valueType) && { source: { type: column.valueType } }),
  };
}

/** The data of a JSON or YAML text as the readers give a table: { columns, data, nrow, rowNames, name }, with `definitions` for a column that is described. Null when there is no table. */
export function readTableOf(value) {
  const table = tableIn(value);
  if (!table?.names.length) return null;
  const { names, rows, described = [], rowNames = null, name = '' } = table;
  // Data are found by this key: two columns of a list of lists can have the same name.
  const keys = names.map((_, index) => `c${index}`);
  const columns = names.map((label, index) => {
    const values = rows.map((row) => row[index]);
    const wanted = ['number', 'integer'].includes(described[index]?.type);
    const read = wanted ? values.map((value) => (Object.hasOwn(NON_FINITE, value) ? NON_FINITE[value] : value)) : values;
    const known = read.filter((value) => !isBlank(value));
    const numeric = known.every((value) => typeof value === 'number') && (known.length > 0 || wanted);
    return { name: keys[index], label, type: numeric ? 'numeric' : 'character', values: read, ...(described[index] && { definitions: definitions(described[index], numeric) }) };
  });
  return {
    name,
    columns: columns.map(({ values, ...column }) => column),
    data: Object.fromEntries(columns.map((column) => [column.name, column.values])),
    nrow: rows.length,
    rowNames,
  };
}

export const readJsonTable = (text) => readTableOf(parseJson(text));

/**
 * How pasted text is to be read: { extension, options } for services/rstats-io.js, or { problem }: 'noTable', or 'badJson'
 * for text that begins as JSON and cannot be read.
 */
export function pastedFormat(input) {
  const text = String(input ?? '');
  if (!text.trim()) return { problem: 'noTable' };
  if (LOOKS_LIKE_JSON.test(text)) {
    if (parseJson(text) === undefined) return { problem: 'badJson' };
    return readJsonTable(text) ? { extension: 'json', options: {} } : { problem: 'noTable' };
  }
  return formatOfSeparator(separatorOf(text), text);
}
/** The format of a text whose columns have this between them. */
export function formatOfSeparator(separator, text) {
  if (separator === ',') return { extension: 'csv', options: {} };
  // As spreadsheets write CSV where the comma is the decimal point.
  if (separator === ';') return /(^|;)\s*-?\d+,\d+\s*(;|\r?$)/m.test(text) ? { extension: 'csv2', options: {} } : { extension: 'csv', options: { delimited: { sep: ';' } } };
  return { extension: 'tsv', options: {} };
}

// "- name: …", "- { …", "name: …" or "name:" and lines further in; a comment or "---" may come before.
const LOOKS_LIKE_YAML = /^\uFEFF?(?:[ \t]*(?:#.*|---[ \t]*)?\r?\n)*(?:- |-\r?\n|(?:"[^"\n]*"|[^\s,;\t"'{[][^,;\t\n]*?):(?: |\r?\n))/;

/** As pastedFormat, and YAML when there is a table in it. */
export async function formatOfPasted(text) {
  if (LOOKS_LIKE_YAML.test(text)) {
    try { if (readTableOf(await readYaml(text))) return { extension: 'yaml', options: {} }; } catch { /* not YAML */ }
  }
  return pastedFormat(text);
}
