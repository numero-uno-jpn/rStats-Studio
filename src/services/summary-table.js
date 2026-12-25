// A mean, an SD and a size for each group, typed by hand (docs/UI_SPECIFICATION.ja.md §37). The table is one of
// count-table.js of the kind `means`: cells[row] = [mean, SD, size], '' where nothing was typed.
import { SUMMARY_COLUMNS, activeSize, emptyTable, plainText, putCells, putName, readNumber, tableNames } from './count-table.js';
import { TOTAL, rectangle } from './pasted-table.js';

/** All groups together: the tests get this many values. */
export const MAX_PEOPLE = 1e6;

/** Why the table cannot be calculated yet, or null: { problem, row, columns }. */
export function summaryProblem({ kind, cells }) {
  if (!cells.length) return { problem: 'empty' };
  const columns = SUMMARY_COLUMNS[kind];
  for (const [row, values] of cells.entries()) {
    const missing = columns.filter((_, column) => (values[column] ?? '') === '');
    if (missing.length) return { problem: 'missing', row, columns: missing };
    if (!(values[1] > 0)) return { problem: 'sd', row };
    if (values[2] < 2) return { problem: 'few', row };
  }
  return cells.reduce((sum, values) => sum + values[2], 0) > MAX_PEOPLE ? { problem: 'many' } : null;
}

/** The problem in words; `D`: directText(locale), `names`: the names of the rows as shown. */
export function summaryHint(table, D, names) {
  const found = summaryProblem(table);
  if (!found) return '';
  const { problem, row, columns = [] } = found;
  return D(`problem.${table.kind}.${problem}`, { name: names[row], what: columns.map((column) => D(`column.${column}`)).join(', '), max: MAX_PEOPLE.toLocaleString('en') });
}

/** The groups in use: [{ name, mean, sd, n }]. */
export function summaryGroups(table, fallback) {
  const names = tableNames(table, fallback).rows;
  return table.cells.slice(0, activeSize(table).rows).map(([mean, sd, n], row) => ({ name: names[row], mean, sd, n }));
}

/**
 * Values with exactly this mean, SD and size. A t-test and an analysis of variance depend on nothing else, so they give
 * for these what they give for the original data. They stay within the calculation: never shown, never kept.
 */
export function valuesLike({ mean, sd, n }) {
  // Pairs at the same distance on both sides; with an odd size one more in the middle.
  const distance = n % 2 ? sd : sd * Math.sqrt((n - 1) / n);
  return Array.from({ length: n }, (_, index) => (n % 2 && index === n - 1 ? mean : index % 2 ? mean - distance : mean + distance));
}

// ---- A table copied from a paper: one row for each group ("Drug | 5.2 (1.1) | 20"), or one column for each.

const NUMBER = String.raw`[+-]?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)`;
const ONE = new RegExp(String.raw`^(?:n\s*=\s*)?(${NUMBER})\s*(?:人|名|例)?$`, 'i');
const TWO = new RegExp(String.raw`^(${NUMBER})\s*(?:(?:±|\+/-|\+-)\s*(${NUMBER})|[(\[]\s*(?:s\.?d\.?\s*[=:]?\s*)?(?:±\s*)?(${NUMBER})\s*[)\]])$`, 'i');
const SIZE_IN_NAME = /[([]?\s*\bn\s*=\s*([\d,]+)\s*[)\]]?/i;

/** The numbers a cell shows: ['5.2', '1.1'] for "5.2 (1.1)" and "5.2 ± 1.1"; [] for an empty one, null for anything else. */
export function numbersIn(cell) {
  const text = plainText(cell);
  if (text === '' || /^[-—―.]+$/.test(text) || /^(na|n\/a|nd)$/i.test(text)) return [];
  const two = text.match(TWO);
  if (two) return [two[1], two[2] ?? two[3]];
  const one = text.match(ONE)?.[1];
  return one === undefined ? null : [one];
}

// What a heading says about its numbers. An error of the mean is not an SD: it is recognised, to be left out.
const WORDS = [
  ['mean', /\b(mean|average|mittelwert|mw|moyenne|media)\b|média|平均|均值|평균/i],
  ['error', /\bs\.?e\.?(m\.?)?(?![a-z])|standard error|標準誤差|标准误|표준오차/i],
  ['sd', /\bs\.?d\.?(?![a-z])|standard deviation|標準偏差|标准差|표준편차|\bdesv|standardabw|écart/i],
  ['size', /\bn\b|\b(size|number|total)\b|人数|例数|标本|표본|인원/i],
];
const rolesIn = (text) => {
  const plain = plainText(text);
  return WORDS.map(([role, pattern]) => [role, plain.search(pattern)]).filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]).map(([role]) => role);
};

const turned = (grid) => (grid[0] ?? []).map((_, j) => grid.map((row) => row[j]));
const hasNumber = (cell) => Boolean(numbersIn(cell)?.length);
const isWord = (cell) => plainText(cell) !== '' && numbersIn(cell) === null;

function headingsOf(grid) {
  const width = grid[0]?.length ?? 0;
  let headerRows = 0;
  while (headerRows < grid.length - 1 && grid[headerRows].slice(width > 1 ? 1 : 0).some(isWord) && !grid[headerRows].slice(1).some(hasNumber)) headerRows += 1;
  let nameColumns = 0;
  while (nameColumns < width - 1 && grid.slice(headerRows).some((row) => isWord(row[nameColumns]))) nameColumns += 1;
  return { headerRows, nameColumns };
}

/** The numbers of a grid read with these headings: { names, rows: [[text]], heads: [role or ''], problems: [text], totalRow }. */
export function summaryParts(input, { headerRows, nameColumns, transpose }) {
  const grid = transpose ? turned(input) : input;
  const body = grid.slice(headerRows);
  const last = (cells) => cells.map(plainText).filter(Boolean).at(-1) ?? '';
  const problems = [];
  const found = body.map((row) => row.slice(nameColumns).map((cell) => {
    const numbers = numbersIn(cell);
    if (numbers === null) problems.push(plainText(cell).slice(0, 20));
    return numbers ?? [];
  }));
  const widths = (found[0] ?? []).map((_, j) => Math.max(...found.map((row) => row[j].length)));
  const rows = found.map((row) => row.flatMap((numbers, j) => Array.from({ length: widths[j] }, (_, k) => numbers[k] ?? '')));
  const heads = widths.flatMap((width, j) => {
    const roles = rolesIn(last(grid.slice(0, headerRows).map((row) => row[nameColumns + j])));
    return Array.from({ length: width }, (_, k) => roles[k] ?? '');
  });
  // "Drug (n = 20)": the size stands with the name.
  const labels = body.map((row) => last(row.slice(0, nameColumns)));
  const sizes = labels.map((label) => label.match(SIZE_IN_NAME)?.[1] ?? '');
  if (sizes.some(Boolean)) { heads.push('size'); rows.forEach((row, i) => row.push(sizes[i])); }
  const names = labels.map((label) => label.replace(SIZE_IN_NAME, '').trim());
  return { names, rows, heads, problems, totalRow: rows.length > 2 ? names.findIndex((name) => TOTAL.test(name)) : -1 };
}

/** What each number is: from the headings, the others in the usual order (mean, SD, size). '' is not used. */
function guessRoles(heads) {
  const free = SUMMARY_COLUMNS.means.filter((role) => !heads.includes(role));
  // An error of the mean stands where the SD would: the next number is not the SD instead.
  if (heads.includes('error')) free.splice(0, free.length, ...free.filter((role) => role !== 'sd'));
  const seen = new Set();
  return heads.map((head) => {
    if (head === 'error') return '';
    const role = head || free.shift() || '';
    if (seen.has(role)) return '';
    seen.add(role);
    return role;
  });
}

/** How a copied table is probably to be read: { headerRows, nameColumns, transpose, roles }. */
export function guessSummary(input) {
  const grid = rectangle(input);
  const readings = [false, true].map((transpose) => {
    const reading = { ...headingsOf(transpose ? turned(grid) : grid), transpose };
    const { heads, rows, problems } = summaryParts(grid, reading);
    const known = new Set(heads.filter((head) => SUMMARY_COLUMNS.means.includes(head))).size;
    return { reading, heads, score: 2 * known + (heads.length === 3 ? 2 : 0) + (rows.length > 1 ? 1 : 0) - 3 * problems.length };
  });
  const { reading, heads } = readings[1].score > readings[0].score ? readings[1] : readings[0];
  return { ...reading, roles: guessRoles(heads) };
}

/** The reading with other headings: what each number is, is read again. */
export function readAgain(grid, reading) {
  return { ...reading, roles: guessRoles(summaryParts(grid, reading).heads) };
}

/** The groups read: { names, cells: [[mean, SD, size]] as texts, problems, totalRow }. */
export function readSummary(grid, { roles, dropTotal = true, ...reading }) {
  const { names, rows, problems, totalRow } = summaryParts(grid, reading);
  const kept = names.map((_, index) => index).filter((index) => !(dropTotal && index === totalRow));
  return { names: kept.map((index) => names[index]), cells: kept.map((index) => SUMMARY_COLUMNS.means.map((role) => rows[index][roles.indexOf(role)] ?? '')), problems, totalRow };
}

/** The table with the groups read. */
export function fromSummary(kind, { names, cells }) {
  return names.reduce((table, name, row) => (name ? putName(table, 'rows', row, name) : table), putCells(emptyTable(kind), cells).table);
}
