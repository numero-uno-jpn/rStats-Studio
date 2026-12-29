// Changes of the whole table (docs/UI_SPECIFICATION.ja.md §40): rows and columns left out, wide ⇄ long, a summary for each
// group, and the columns of another file. Every function takes a dataset and returns { dataset, ... } with a new one; nothing
// here changes its argument. The reshaping, summaries and joins themselves are done by the engine (`core`).
//
// Rows or columns left out: the same data (id and rows are kept). The others make other data, with a new id.
import { isReservedName } from '../../data/reserved-names.js';
import { formulaName } from '../formula-words.js';
import { isUserMissing, orderedLevels } from '../data-definitions.js';
import { defaultNumericRole } from '../column-role.js';
import { fixedVariable, isLive, isResultColumn } from './derived-columns.js';

export const RESHAPE_OPERATIONS = ['rows', 'columns', 'longer', 'wider', 'summary', 'join'];
export const SUMMARY_STATS = ['n', 'mean', 'sd', 'median', 'q1', 'q3', 'min', 'max', 'sum'];
export const DUPLICATE_RULES = ['mean', 'median', 'min', 'max', 'sum', 'first', 'last', 'concat'];

const isBlank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));
const least = (list) => list.reduce((a, b) => Math.min(a, b));
const greatest = (list) => list.reduce((a, b) => Math.max(a, b));
const isNumeric = (variable) => ['number', 'integer'].includes(variable.type);
const byIds = (dataset, ids) => ids.map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean);
/** The value, or null where it is missing or defined as missing. */
const read = (row, variable) => (isBlank(row[variable.name]) || isUserMissing(variable, row[variable.name]) ? null : row[variable.name]);
/** One text for the values of several columns: equal texts, equal values. */
const keyOf = (row, variables) => JSON.stringify(variables.map((variable) => { const value = read(row, variable); return value === null ? null : String(value).trim(); }));

/** A name that is not in `used`, which it joins. */
export function freeName(wanted, used) {
  let name = wanted;
  for (let i = 2; used.has(name) || isReservedName(name); i += 1) name = `${wanted}_${i}`;
  used.add(name);
  return name;
}

function newColumn(name, all, extra = {}) {
  const values = all.map((value) => (value === Infinity || value === -Infinity ? null : value)); // a sum too large to be written
  const present = values.filter((value) => !isBlank(value));
  const numeric = present.length > 0 && present.every((value) => typeof value === 'number');
  const type = numeric ? (present.every(Number.isInteger) ? 'integer' : 'number') : 'text';
  return { variable: { id: crypto.randomUUID(), name, label: name, type, role: numeric ? defaultNumericRole(values) : 'nominal', ...extra }, values: values.map((value) => (isBlank(value) ? null : value)) };
}
/** A column of the data as it was, in other rows. Its values no longer follow others. */
const plainVariable = (dataset, variable) => {
  if (isLive(variable)) return fixedVariable(variable, dataset.variables);
  // The rows are other ones: the result it was made from has no values for them.
  if (isResultColumn(variable)) return { ...variable, derivedFrom: { ...variable.derivedFrom, analysis: { ...variable.derivedFrom.analysis, recordId: null } } };
  return variable;
};
const keptColumn = (dataset, variable, rows, name = variable.name) => ({
  variable: { ...plainVariable(dataset, variable), name, ...(name === variable.name ? {} : { label: name }) },
  values: rows.map((row) => row?.[variable.name] ?? null),
});

function newDataset(dataset, name, columns, count) {
  const rows = Array.from({ length: count }, (_, index) => {
    const row = { __rowId: crypto.randomUUID() };
    for (const { variable, values } of columns) row[variable.name] = values[index];
    return row;
  });
  return { id: crypto.randomUUID(), name, variables: columns.map(({ variable }) => variable), rows, revision: dataset.revision ?? 0 };
}

// ---------- rows and columns left out ----------
/** The rows with missing values in any (or all) of the columns. */
export function rowsWithMissing(dataset, ids, how = 'any') {
  const variables = byIds(dataset, ids);
  if (!variables.length) return new Set();
  const test = how === 'all' ? 'every' : 'some';
  return new Set(dataset.rows.filter((row) => variables[test]((variable) => read(row, variable) === null)).map((row) => row.__rowId));
}
/** The rows that repeat an earlier one in all of the columns; the first is kept. */
export function repeatedRows(dataset, ids) {
  const variables = byIds(dataset, ids);
  const seen = new Set();
  const found = new Set();
  if (!variables.length) return found;
  for (const row of dataset.rows) {
    const key = keyOf(row, variables);
    if (seen.has(key)) found.add(row.__rowId);
    seen.add(key);
  }
  return found;
}
export const withoutRows = (dataset, rowIds) => ({ dataset: { ...dataset, rows: dataset.rows.filter((row) => !rowIds.has(row.__rowId)) } });

export function withoutColumns(dataset, ids) {
  const gone = byIds(dataset, ids);
  const rows = dataset.rows.map((row) => {
    const copy = { ...row };
    for (const variable of gone) delete copy[variable.name];
    if (copy.__importMeta) {
      const meta = Object.fromEntries(Object.entries(copy.__importMeta).filter(([id]) => !ids.includes(id)));
      if (Object.keys(meta).length) copy.__importMeta = meta;
      else delete copy.__importMeta;
    }
    return copy;
  });
  return { dataset: { ...dataset, variables: dataset.variables.filter((variable) => !ids.includes(variable.id)), rows } };
}

// A column of Studio's own beside those of the data, which are called by their names: none of them has a no-break space first.
const OWN = formulaName('\u00a0row');

// ---------- wide → long ----------
/**
 * { values: ids of the columns to put below each other, ids: of the columns that say whose a row is, others: keep the
 *   remaining columns, namesTo, valuesTo, idName: of the numbers made when `ids` is empty, dropMissing, name }
 */
export function toLong(dataset, { values, ids = [], others = true, namesTo, valuesTo, idName = 'ID', dropMissing = false, name = dataset.name }, core) {
  const stacked = byIds(dataset, values);
  const kept = dataset.variables.filter((variable) => !values.includes(variable.id) && (ids.includes(variable.id) || others));
  // Words among numbers: all of them as words.
  const words = !stacked.every(isNumeric);
  const nameOf = new Map(stacked.map(({ name }) => [formulaName(name), name]));
  const frame = { [OWN]: dataset.rows.map((_, index) => index) };
  stacked.forEach((variable) => { frame[formulaName(variable.name)] = dataset.rows.map((row) => { const value = read(row, variable); return value === null || !words ? value : String(value); }); });
  const long = core.pivotLonger(frame, { cols: [...nameOf.keys()], namesTo: 'name', valuesTo: 'value', valuesDropNa: dropMissing });
  const from = Array.from(long[OWN], (index) => dataset.rows[index]);
  const used = new Set();
  const columns = [];
  if (!ids.length) {
    for (const variable of kept) used.add(variable.name);
    columns.push(newColumn(freeName(idName, used), Array.from(long[OWN], (index) => index + 1), { role: 'id' }));
  }
  for (const variable of kept) { used.add(variable.name); columns.push(keptColumn(dataset, variable, from)); }
  const names = stacked.map((variable) => variable.name);
  columns.push(newColumn(freeName(namesTo, used), Array.from(long.name, (item) => nameOf.get(item)), { levels: names }));
  const levels = [...new Set(stacked.flatMap((variable) => (variable.levels ?? []).map(String)))];
  const sameScale = stacked.every(({ role }) => role === stacked[0].role) && stacked[0].role !== 'id';
  columns.push(newColumn(freeName(valuesTo, used), Array.from(long.value), { ...(levels.length ? { levels } : {}), ...(sameScale && (levels.length || stacked[0].role === 'ordinal') ? { role: stacked[0].role } : {}) }));
  return { dataset: newDataset(dataset, name, columns, from.length) };
}

// ---------- long → wide ----------
/**
 * { ids, names: ids of the columns whose values name the new columns, values: ids of the columns with the measurements,
 *   prefix: put the name of the naming column before its value, rule: of DUPLICATE_RULES, for several values in one cell }
 * Returns also `duplicates` (cells with several values), `skipped` (rows without an ID or a name), `lost` (columns left out,
 * because they differ within an ID). Without a rule, and with duplicates, `dataset` is null.
 */
export function toWide(dataset, { ids, names, values, prefix = false, rule = null, name = dataset.name }, core) {
  const [idColumns, nameColumns, valueColumns] = [ids, names, values].map((list) => byIds(dataset, list));
  const rows = dataset.rows.filter((row) => [...idColumns, ...nameColumns].every((variable) => read(row, variable) !== null));
  const skipped = dataset.rows.length - rows.length;
  const people = new Map(); // the key of an ID → its rows
  for (const row of rows) { const key = keyOf(row, idColumns); if (!people.has(key)) people.set(key, []); people.get(key).push(row); }
  const personOf = new Map([...people.keys()].map((key, index) => [key, index]));

  // The new columns, in the order of the categories.
  const levels = nameColumns.map((variable) => orderedLevels(variable, rows.map((row) => String(row[variable.name]).trim())));
  const conditions = new Map();
  for (const row of rows) { const key = keyOf(row, nameColumns); if (!conditions.has(key)) conditions.set(key, nameColumns.map((variable) => String(row[variable.name]).trim())); }
  const ordered = [...conditions].sort(([, a], [, b]) => { for (let i = 0; i < a.length; i += 1) { const d = levels[i].indexOf(a[i]) - levels[i].indexOf(b[i]); if (d) return d; } return 0; });
  const conditionOf = new Map(ordered.map(([key], index) => [key, String(index)]));

  const cells = new Map();
  for (const row of rows) { const cell = `${personOf.get(keyOf(row, idColumns))} ${conditionOf.get(keyOf(row, nameColumns))}`; cells.set(cell, (cells.get(cell) ?? 0) + 1); }
  const repeated = [...cells].filter(([, n]) => n > 1);
  const first = repeated[0]?.[0].split(' ').map(Number);
  const duplicates = { count: repeated.length, example: first ? [...JSON.parse([...people.keys()][first[0]]), ...ordered[first[1]][1]].join(', ') : '' };

  // Columns with one value for each ID go along; the others cannot.
  const others = dataset.variables.filter((variable) => ![...ids, ...names, ...values].includes(variable.id));
  const constant = others.filter((variable) => [...people.values()].every((own) => new Set(own.map((row) => read(row, variable)).filter((value) => value !== null).map(String)).size <= 1));
  const lost = others.filter((variable) => !constant.includes(variable)).map((variable) => variable.name);
  const report = { duplicates, skipped, lost, kept: constant.map((variable) => variable.name) };
  if ((duplicates.count && !rule) || !rows.length) return { dataset: null, ...report };

  const summarize = {
    mean: (list) => core.mean(list), median: (list) => core.median(list), sum: (list) => core.sum(list),
    min: least, max: greatest,
    first: (list) => list[0], last: (list) => list[list.length - 1], concat: (list) => (list.length > 1 ? list.join(', ') : list[0]),
  }[rule ?? 'first'];
  const used = new Set();
  const columns = [...idColumns, ...constant].map((variable) => {
    used.add(variable.name);
    return keptColumn(dataset, variable, [...people.values()].map((own) => own.find((row) => read(row, variable) !== null) ?? own[0]));
  });
  for (const variable of valueColumns) {
    const asText = !isNumeric(variable) || (rule === 'concat' && duplicates.count > 0);
    const wide = core.pivotWider({
      person: rows.map((row) => personOf.get(keyOf(row, idColumns))),
      condition: rows.map((row) => conditionOf.get(keyOf(row, nameColumns))),
      value: rows.map((row) => { const value = read(row, variable); return value === null || !asText ? value : String(value); }),
    }, { idCols: 'person', namesFrom: 'condition', valuesFrom: 'value', valuesFn: (list) => { const present = list.filter((value) => !isBlank(value)); return present.length ? summarize(present) : null; } });
    ordered.forEach(([, labels], index) => {
      const parts = labels.map((label, i) => (prefix ? `${nameColumns[i].name}_${label}` : label));
      const column = newColumn(freeName([...(valueColumns.length > 1 ? [variable.name] : []), ...parts].join('_'), used), Array.from(wide[String(index)]));
      // The levels of a category stay with its values.
      if (!isNumeric(variable)) Object.assign(column.variable, { role: variable.role, ...(variable.levels?.length ? { levels: variable.levels } : {}) });
      columns.push(column);
    });
  }
  return { dataset: newDataset(dataset, name, columns, people.size), ...report };
}

// ---------- one row for each group ----------
/** { groups: ids, values: ids, stats: of SUMMARY_STATS, statNames: { mean: '平均', … }, countName }. The first column has the number of rows. */
export function toSummary(dataset, { groups, values = [], stats = [], statNames = {}, countName = 'n', name = dataset.name }, core) {
  const groupColumns = byIds(dataset, groups);
  const valueColumns = byIds(dataset, values);
  const rows = dataset.rows.filter((row) => groupColumns.every((variable) => read(row, variable) !== null));
  const skipped = dataset.rows.length - rows.length;
  if (!rows.length || !groupColumns.length) return { dataset: null, skipped };
  const levels = groupColumns.map((variable) => orderedLevels(variable, rows.map((row) => String(row[variable.name]).trim())));
  const found = new Map();
  for (const row of rows) { const key = keyOf(row, groupColumns); if (!found.has(key)) found.set(key, row); }
  const places = (row) => groupColumns.map((variable, i) => levels[i].indexOf(String(row[variable.name]).trim()));
  const ordered = [...found].map(([key, row]) => ({ key, row, at: places(row) })).sort((a, b) => { for (let i = 0; i < a.at.length; i += 1) if (a.at[i] !== b.at[i]) return a.at[i] - b.at[i]; return 0; });
  const groupOf = new Map(ordered.map(({ key }, index) => [key, index]));
  const label = rows.map((row) => groupOf.get(keyOf(row, groupColumns)));

  const compute = {
    n: (list) => list.length, mean: (list) => core.mean(list), sd: (list) => (list.length > 1 ? core.sd(list) : NaN), median: (list) => core.median(list),
    q1: (list) => core.quantile(list, 0.25), q3: (list) => core.quantile(list, 0.75), min: least, max: greatest, sum: (list) => core.sum(list),
  };
  const frame = { [OWN]: rows.map(() => 1) };
  valueColumns.forEach((variable) => { frame[formulaName(variable.name)] = rows.map((row) => read(row, variable)); });
  const table = core.aggregate(frame, { group: label }, (list) => {
    const present = Array.from(list).filter((value) => !isBlank(value));
    return Object.fromEntries(['n', ...stats.filter((stat) => stat !== 'n')].map((stat) => [stat, present.length || stat === 'n' ? compute[stat](present) : NaN]));
  });
  const used = new Set();
  const columns = groupColumns.map((variable) => { used.add(variable.name); return keptColumn(dataset, variable, ordered.map(({ row }) => row)); });
  columns.push(newColumn(freeName(countName, used), Array.from(table[`${OWN}.n`]), { role: 'continuous' }));
  valueColumns.forEach((variable) => {
    for (const stat of stats) columns.push(newColumn(freeName(`${variable.name}_${statNames[stat] ?? stat}`, used), Array.from(table[`${formulaName(variable.name)}.${stat}`]), { role: 'continuous' }));
  });
  return { dataset: newDataset(dataset, name, columns, ordered.length), skipped };
}

// ---------- the columns of another file ----------
/**
 * { keys: [[id here, id in the other data], …], keep: 'left' | 'both' | 'all' }. Rows whose key is missing have no partner.
 * Returns also `matched` (rows here with a partner), `unmatched` and `extra` ({ count, examples } without one, here and
 * there), `repeated`: keys that occur more than once in the other data, so that rows here are repeated.
 */
export function joined(dataset, other, { keys, keep = 'left', name = dataset.name }, core) {
  const here = byIds(dataset, keys.map(([id]) => id));
  const there = byIds(other, keys.map(([, id]) => id));
  const keyed = (rows, variables, side) => rows.map((row, index) => (variables.some((variable) => read(row, variable) === null) ? `${side}${index}` : keyOf(row, variables)));
  const [a, b] = [keyed(dataset.rows, here, 'x'), keyed(other.rows, there, 'y')];
  const pairs = core.merge({ key: a, i: a.map((_, index) => index) }, { key: b, j: b.map((_, index) => index) }, { by: 'key', all: true, sort: false });
  const all = Array.from(pairs.key, (_, at) => [pairs.i[at] ?? null, pairs.j[at] ?? null]);
  const show = (rows, variables) => ({ count: rows.length, examples: [...new Set(rows.map((row) => variables.map((variable) => row[variable.name] ?? '—').join(', ')))].slice(0, 3) });
  const unmatched = show(all.filter(([, j]) => j === null).map(([i]) => dataset.rows[i]), here);
  const extra = show(all.filter(([i]) => i === null).map(([, j]) => other.rows[j]), there);
  const chosen = all.filter(([i, j]) => (i !== null && j !== null) || (i !== null ? keep !== 'both' : keep === 'all'))
    .sort(([i, j], [k, l]) => (i ?? Infinity) - (k ?? Infinity) || (j ?? -1) - (l ?? -1) || 0);
  // Infinity − Infinity is NaN: rows only in the other data stay in its order.
  const rowsHere = chosen.map(([i]) => (i === null ? null : dataset.rows[i]));
  const rowsThere = chosen.map(([, j]) => (j === null ? null : other.rows[j]));
  const used = new Set();
  const columns = dataset.variables.map((variable) => {
    used.add(variable.name);
    const at = here.indexOf(variable);
    const column = keptColumn(dataset, variable, rowsHere);
    if (at >= 0) {
      column.values = column.values.map((value, index) => (rowsHere[index] ? value : rowsThere[index][there[at].name]));
      if (isNumeric(variable) && !isNumeric(there[at]) && keep === 'all') {
        column.variable = { ...column.variable, type: 'text', role: variable.role === 'continuous' ? 'nominal' : variable.role };
        column.values = column.values.map((value) => (isBlank(value) ? null : String(value)));
      } else if (!isNumeric(variable)) column.values = column.values.map((value) => (isBlank(value) ? null : String(value)));
      else if (variable.type === 'integer' && column.values.some((value) => !isBlank(value) && !Number.isInteger(Number(value)))) column.variable = { ...column.variable, type: 'number' };
    }
    return column;
  });
  for (const variable of other.variables) {
    if (there.includes(variable)) continue;
    const column = keptColumn(other, variable, rowsThere, freeName(variable.name, used));
    column.variable.id = crypto.randomUUID();
    columns.push(column);
  }
  const matched = new Set(all.filter(([i, j]) => i !== null && j !== null).map(([i]) => i)).size;
  const times = new Map();
  for (const key of b) times.set(key, (times.get(key) ?? 0) + 1);
  const repeated = new Set(a.filter((key) => (times.get(key) ?? 0) > 1)).size;
  return { dataset: newDataset(dataset, name, columns, chosen.length), matched, unmatched, extra, repeated, added: columns.length - dataset.variables.length };
}
