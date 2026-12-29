// A table typed by hand: counts, or one row for each group with its mean, SD and size or with its events and total (docs/UI_SPECIFICATION.ja.md §37). The behaviour follows the direct input of
// Reactive stat (EMUYN): the part in use grows to the last cell filled in, and an empty cell inside it counts as 0
// (in a table of counts only: a mean or an SD that was forgotten is not 0).
//
// The table is { kind, groups, rowNames, columnNames, cells }: cells[row][column] is a number or '' (not filled in);
// a name is '' until the user gives one, so that the names shown by default follow the language.

export const TABLE_KINDS = ['cross', 'paired', 'agreement', 'accuracy', 'means', 'events'];
// The kinds with one row for each group, and what their columns are.
export const SUMMARY_COLUMNS = { means: ['mean', 'sd', 'size'], events: ['events', 'total'] };
export const START_SIZE = 6;
export const MAX_SIZE = 20;
export const MAX_COUNT = 1e9;

export const isSquareKind = (kind) => kind === 'paired' || kind === 'agreement';
export const isFixedKind = (kind) => kind === 'accuracy';
export const isSummaryKind = (kind) => Object.hasOwn(SUMMARY_COLUMNS, kind);
/** Kinds of one family can be changed into each other: the numbers mean the same. */
export const familyOf = (kind) => (isSummaryKind(kind) ? kind : 'counts');
/** Events and total of one group: its proportion is compared with a given one. */
export const isOneProportion = ({ kind, cells }) => kind === 'events' && cells.length === 1;
/** The analysis that calculates a table of this kind. */
export const sectionOfKind = (kind) => (kind === 'means' ? 'summary-means' : 'contingency');
/** Whether an analysis with these settings reads the table typed by hand, and nothing of the data. */
export const readsTypedTable = (section, options) => section === 'summary-means' || (section === 'contingency' && options?.contingencySource === 'direct');

export const emptyTable = (kind = 'cross') => ({ kind, groups: 'rows', rowNames: [], columnNames: [], cells: [] });

/** Half-width digits and signs, without the spaces around (also the no-break space of web pages). */
export const plainText = (value) => String(value ?? '').normalize('NFKC').replace(/[\u2212\u2012\u2013]/g, '-').trim();

/** 1,234 or 12,345.6: the comma separates thousands. "10,20" is not a number (it would be read as 1020). */
export const isThousands = (text) => /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(text);

/** The number a text shows, NaN for anything else, '' for nothing. */
export function readNumber(value) {
  const text = plainText(value);
  if (text === '') return '';
  if (isThousands(text)) return Number(text.replaceAll(',', ''));
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text) ? Number(text) : NaN;
}

/** As readNumber, for one number typed in the language of the screen: "1,5" where the comma is the decimal sign. */
export function readDecimal(value, locale) {
  const text = plainText(value);
  const comma = (1.5).toLocaleString(locale).includes(',') && /^[+-]?\d*,\d+$/.test(text);
  return readNumber(comma ? text.replace(',', '.') : text);
}

/** { value, problem }: a count to keep. problem: 'notNumber' and 'notWhole' leave the cell empty, 'range' moves to the limit. */
export function readCount(value) {
  const number = readNumber(value);
  if (number === '') return { value: '', problem: null };
  if (Number.isNaN(number)) return { value: '', problem: 'notNumber' };
  if (number < 0) return { value: 0, problem: 'range' };
  if (number > MAX_COUNT) return { value: MAX_COUNT, problem: 'range' };
  if (!Number.isInteger(number)) return { value: '', problem: 'notWhole' };
  return { value: number, problem: null };
}

/** As readCount, for a mean or an SD: any number. What it may not be is told beside the table (summary-table.js). `locale`: of what is typed. */
export function readValue(value, locale) {
  const number = locale ? readDecimal(value, locale) : readNumber(value);
  return number === '' || Number.isFinite(number) ? { value: number, problem: null } : { value: '', problem: 'notNumber' };
}
const readerOf = (kind, column) => (['mean', 'sd'].includes(SUMMARY_COLUMNS[kind]?.[column]) ? readValue : readCount);
/** Whether what is being typed is already a value, so that it counts before the cell is left. */
export const isWhole = (kind, column, text, locale) => (readerOf(kind, column) === readCount ? /^\d{0,9}$/.test(text)
  : /^(-?\d{1,15}(\.\d+)?)?$/.test(text) || (Boolean(locale) && /^-?\d{1,15},\d+$/.test(text) && Number.isFinite(readDecimal(text, locale))));

const filled = (value) => value !== '' && value !== null && value !== undefined;

/** The part in use: { rows, columns }, up to the last cell filled in. */
export function activeSize({ kind, cells }) {
  if (isFixedKind(kind)) return { rows: 2, columns: 2 };
  if (isSummaryKind(kind)) return { rows: Math.max(1, cells.length), columns: SUMMARY_COLUMNS[kind].length };
  let rows = 1;
  let columns = 1;
  cells.forEach((row, i) => row.forEach((value, j) => {
    if (!filled(value)) return;
    rows = Math.max(rows, i + 1);
    columns = Math.max(columns, j + 1);
  }));
  return isSquareKind(kind) ? { rows: Math.max(rows, columns), columns: Math.max(rows, columns) } : { rows, columns };
}

/** How many rows and columns to show: one more than the part in use, so that there is always room to go on. */
export function shownSize(table) {
  if (isFixedKind(table.kind)) return { rows: 2, columns: 2 };
  const { rows, columns } = activeSize(table);
  const shown = (used) => Math.min(MAX_SIZE, Math.max(START_SIZE, used + 1));
  return { rows: shown(rows), columns: isSummaryKind(table.kind) ? columns : shown(columns) };
}

/** The table with the values of `block` (texts) put in from a cell on; { table, problems: [{ text, problem }], cut }. `locale`: of what is typed ("5,2"). */
export function putCells(table, block, row = 0, column = 0, locale = undefined) {
  const size = isFixedKind(table.kind) ? 2 : MAX_SIZE;
  const width = SUMMARY_COLUMNS[table.kind]?.length ?? size;
  const cells = table.cells.map((values) => [...values]);
  const problems = [];
  let cut = false;
  block.forEach((values, i) => values.forEach((text, j) => {
    const [at, to] = [row + i, column + j];
    if (at >= size || to >= width) { cut ||= plainText(text) !== ''; return; }
    const { value, problem } = readerOf(table.kind, to)(text, locale);
    if (problem) problems.push({ text: plainText(text).slice(0, 20), problem });
    while (cells.length <= at) cells.push([]);
    while (cells[at].length <= to) cells[at].push('');
    cells[at][to] = value;
  }));
  return { table: trimmed({ ...table, cells }), problems, cut };
}

/** Without the empty cells beyond the part in use, so that equal tables are stored equally. */
function trimmed(table) {
  const used = table.cells.map((row) => row.slice(0, row.map(filled).lastIndexOf(true) + 1));
  return { ...table, cells: used.slice(0, used.map((row) => row.length > 0).lastIndexOf(true) + 1) };
}

/** The table of this kind and these groups with what was read from a copied one (pasted-table.js readTable()). */
export function fromPasted({ kind, groups }, { counts, rowNames, columnNames }) {
  let [lines, names] = [counts, columnNames];
  if (isSquareKind(kind)) {
    // One list of names for both sides: rows written in another order than the columns come into theirs.
    const order = columnNames.map((name) => rowNames.indexOf(name));
    if (new Set(order).size === rowNames.length && !order.includes(-1)) lines = order.map((index) => counts[index]);
    if (!columnNames.some(Boolean)) names = rowNames;
  }
  let table = putCells({ ...emptyTable(kind), groups }, lines.map((row) => row.map(String))).table;
  if (!isSquareKind(kind)) rowNames.forEach((name, index) => { table = putName(table, 'rows', index, name); });
  names.forEach((name, index) => { table = putName(table, 'columns', index, name); });
  return table;
}

export function putName(table, side, index, name) {
  // The categories of a square table are the same on both sides: kept once.
  const key = side === 'rows' && !isSquareKind(table.kind) ? 'rowNames' : 'columnNames';
  const names = Array.from({ length: Math.max(table[key].length, index + 1) }, (_, i) => table[key][i] ?? '');
  names[index] = String(name ?? '').trim();
  return { ...table, [key]: names };
}

/** Names as shown: the user's, or `fallback(side, index)`; two that are the same are told apart, as every level is one. */
export function tableNames(table, fallback) {
  const { rows, columns } = shownSize(table);
  const square = isSquareKind(table.kind);
  const named = (side, count) => {
    const names = side === 'rows' && !square ? table.rowNames : table.columnNames;
    const seen = new Set();
    return Array.from({ length: count }, (_, index) => {
      const base = names[index] || fallback(square ? 'both' : side, index);
      let name = base;
      for (let n = 2; seen.has(name); n += 1) name = `${base} (${n})`;
      seen.add(name);
      return name;
    });
  };
  return { rows: named('rows', rows), columns: named('columns', columns) };
}

/** The table in use with its zeros: { rows, columns, counts, n }. Events and totals become "event" and "no event". */
export function countsOf(table, fallback) {
  const size = activeSize(table);
  const names = tableNames(table, fallback);
  if (table.kind === 'events') {
    const counts = table.cells.map(([events, total]) => [events || 0, Math.max(0, (total || 0) - (events || 0))]);
    return { rows: names.rows.slice(0, counts.length), columns: [0, 1].map((index) => fallback('outcome', index)), counts, n: counts.flat().reduce((sum, value) => sum + value, 0) };
  }
  const counts = Array.from({ length: size.rows }, (_, i) => Array.from({ length: size.columns }, (_, j) => (filled(table.cells[i]?.[j]) ? table.cells[i][j] : 0)));
  return { rows: names.rows.slice(0, size.rows), columns: names.columns.slice(0, size.columns), counts, n: counts.flat().reduce((sum, value) => sum + value, 0) };
}

/** Why the table cannot be calculated yet, or null: 'empty', 'needTwo', 'emptyLine' (a row or column of zeros). */
export function tableProblem(table) {
  const { counts } = countsOf(table, () => '');
  if (!counts.flat().some(Boolean)) return 'empty';
  if (counts.length < 2 || counts[0].length < 2) return 'needTwo';
  // A category nobody chose is an answer for two ratings of the same subjects; elsewhere there is nothing to compare.
  if (isSquareKind(table.kind)) return null;
  const columns = counts[0].map((_, j) => counts.map((row) => row[j]));
  return [...counts, ...columns].some((line) => !line.some(Boolean)) ? 'emptyLine' : null;
}

/** Another kind for the same table; { table } or { problem }: the numbers are never dropped. */
export function changeKind(table, kind) {
  const { rows, columns } = activeSize({ ...table, kind: 'cross' });
  const empty = !table.cells.flat().some(filled);
  if (isFixedKind(kind) && !empty && (rows > 2 || columns > 2)) return { problem: 'twoByTwo' };
  if (isSquareKind(kind) && !empty && rows !== columns && !isSquareKind(table.kind)) return { problem: 'square' };
  const next = { ...table, kind };
  // From a square table the shared names are those of both sides.
  if (isSquareKind(table.kind) && !isSquareKind(kind)) next.rowNames = [...table.columnNames];
  return { table: next };
}

export const transposed = ({ rows, columns, counts, ...rest }) => ({ ...rest, rows: columns, columns: rows, counts: columns.map((_, j) => counts.map((row) => row[j])) });
