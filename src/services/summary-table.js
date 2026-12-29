// One row for each group, typed by hand (docs/UI_SPECIFICATION.ja.md §37). The table is one of count-table.js of the kind
// `means`: cells[row] = [mean, SD, size], or `events`: [events, total]; '' where nothing was typed.
import { limitsOf } from './limits.js';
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
    if (kind === 'events') {
      if (values[1] < 1) return { problem: 'total', row };
      if (values[0] > values[1]) return { problem: 'more', row };
      continue;
    }
    if (!(values[1] > 0)) return { problem: 'sd', row };
    if (values[2] < 2) return { problem: 'few', row };
  }
  if (kind === 'events') {
    // Nobody, or everybody, in all groups: nothing to compare.
    const same = cells.length > 1 && (cells.every(([events]) => events === 0) || cells.every(([events, total]) => events === total));
    return same ? { problem: 'same' } : null;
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

// Events: "12/20", "12 of 20 (60%)", "12 (60%)", "60%". A number in brackets is the percentage: known, and left out.
const PERCENT = String.raw`\d+(?:\.\d+)?`;
const SHARE = String.raw`(?:\s*[(\[]\s*${PERCENT}\s*%?\s*[)\]])?`;
const OF_TOTAL = new RegExp(String.raw`^(${NUMBER})\s*(?:/|of|out of)\s*(${NUMBER})${SHARE}$`, 'i');
const WITH_SHARE = new RegExp(String.raw`^(${NUMBER})${SHARE}$`);
const SHARE_ALONE = new RegExp(String.raw`^${PERCENT}\s*%$`);

/** As numbersIn, with what the way of writing says about each: [[text, role]]. */
function eventsIn(cell) {
  const text = plainText(cell);
  if (SHARE_ALONE.test(text)) return [[text, 'percent']];
  const both = text.match(OF_TOTAL);
  if (both) return [[both[1], 'events'], [both[2], 'total']];
  const one = text.match(WITH_SHARE);
  if (one) return [[one[1], one[0] === one[1] ? '' : 'events']];
  return numbersIn(cell)?.length === 1 || numbersIn(cell)?.length === 0 ? numbersIn(cell).map((number) => [number, '']) : null;
}
/** [[text, role]] of a cell for a kind of table; null for anything that is not a number. */
const partsIn = (kind, cell) => (kind === 'events' ? eventsIn(cell) : numbersIn(cell)?.map((text) => [text, '']) ?? null);

// What a heading says about its numbers. An error of the mean is not an SD: it is recognised, to be left out.
const WORDS = { means: [
  ['mean', /\b(mean|average|mittelwert|mw|moyenne|media)\b|média|平均|均值|평균/i],
  ['error', /\bs\.?e\.?(m\.?)?(?![a-z])|standard error|標準誤差|标准误|표준오차/i],
  ['sd', /\bs\.?d\.?(?![a-z])|standard deviation|標準偏差|标准差|표준편차|\bdesv|standardabw|écart/i],
  ['size', /\bn\b|\b(size|number|total)\b|人数|例数|标本|표본|인원/i],
],
// Those without the event are not the total: recognised, to be left out.
events: [
  ['none', /\b(no|non|not|without|ohne|sans|sin|sem|kein\w*)\b|なし|無し|非|未|无|없음/i],
  ['events', /\b(events?|cases?|responders?|deaths?|yes|ereignisse?|événements?|eventos?|casos?|cas)\b|件数|発生|あり|事件|事件数|发生|건수|사건/i],
  ['total', /\b(n|total|size|number|gesamt|anzahl|effectif|totale?)\b|人数|総数|例数|合計|总数|전체|인원/i],
  ['percent', /%|\b(percent|proportion|rate)\b|割合|率|比例|비율/i],
] };
const rolesIn = (kind, text) => {
  const plain = plainText(text);
  const found = WORDS[kind].map(([role, pattern]) => [role, plain.search(pattern)]).filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]).map(([role]) => role);
  return kind === 'events' && found.includes('none') ? ['none'] : found;
};

const turned = (grid) => (grid[0] ?? []).map((_, j) => grid.map((row) => row[j]));

function headingsOf(grid, kind) {
  const hasNumber = (cell) => Boolean(partsIn(kind, cell)?.length);
  // "5.2 (4.1, 6.3)" cannot be read, but it is no name either; "5 mg" is one.
  const isWord = (cell) => plainText(cell) !== '' && partsIn(kind, cell) === null && !/^[+-]?[\d.,]+\s*[([]/.test(plainText(cell));
  const width = grid[0]?.length ?? 0;
  let headerRows = 0;
  while (headerRows < grid.length - 1 && grid[headerRows].slice(width > 1 ? 1 : 0).some(isWord) && !grid[headerRows].slice(1).some(hasNumber)) headerRows += 1;
  let nameColumns = 0;
  while (nameColumns < width - 1 && grid.slice(headerRows).some((row) => isWord(row[nameColumns]))) nameColumns += 1;
  return { headerRows, nameColumns };
}

/** The numbers of a grid read with these headings: { names, rows: [[text]], heads: [role or ''], problems: [text], totalRow }. */
export function summaryParts(input, { kind = 'means', headerRows, nameColumns, transpose }) {
  const grid = transpose ? turned(input) : input;
  const body = grid.slice(headerRows);
  const last = (cells) => cells.map(plainText).filter(Boolean).at(-1) ?? '';
  const problems = [];
  const found = body.map((row) => row.slice(nameColumns).map((cell) => {
    const numbers = partsIn(kind, cell);
    if (numbers === null) problems.push(plainText(cell).slice(0, 20));
    return numbers ?? [];
  }));
  const widths = (found[0] ?? []).map((_, j) => limitsOf(found.map((row) => row[j].length))[1]);
  const rows = found.map((row) => row.flatMap((numbers, j) => Array.from({ length: widths[j] }, (_, k) => numbers[k]?.[0] ?? '')));
  const heads = widths.flatMap((width, j) => {
    const roles = rolesIn(kind, last(grid.slice(0, headerRows).map((row) => row[nameColumns + j])));
    // The way the numbers are written says more than the heading.
    return Array.from({ length: width }, (_, k) => found.map((row) => row[j][k]?.[1]).find(Boolean) ?? roles[k] ?? '');
  });
  // "Drug (n = 20)": the size stands with the name.
  const labels = body.map((row) => last(row.slice(0, nameColumns)));
  const sizes = labels.map((label) => label.match(SIZE_IN_NAME)?.[1] ?? '');
  if (sizes.some(Boolean)) {
    // "n" over the numbers is then that of the events.
    if (kind === 'events' && !heads.includes('events')) heads.splice(0, heads.length, ...heads.map((head) => (head === 'total' ? 'events' : head)));
    heads.push(SUMMARY_COLUMNS[kind].at(-1));
    rows.forEach((row, i) => row.push(sizes[i]));
  }
  const names = labels.map((label) => label.replace(SIZE_IN_NAME, '').trim());
  return { names, rows, heads, problems, totalRow: rows.length > 2 ? names.findIndex((name) => TOTAL.test(name)) : -1 };
}

/** What each number is: from the headings, the others in the usual order (mean, SD, size; events, total). '' is not used. */
function guessRoles(heads, kind) {
  const roles = SUMMARY_COLUMNS[kind];
  const free = roles.filter((role) => !heads.includes(role));
  // An error of the mean stands where the SD would: the next number is not the SD instead.
  if (heads.includes('error')) free.splice(0, free.length, ...free.filter((role) => role !== 'sd'));
  // Nor are those without the event the total.
  if (heads.includes('none')) free.length = 0;
  const seen = new Set();
  return heads.map((head) => {
    if (head && !roles.includes(head)) return '';
    const role = head || free.shift() || '';
    if (seen.has(role)) return '';
    seen.add(role);
    return role;
  });
}

/** How a copied table is probably to be read: { kind, headerRows, nameColumns, transpose, roles }. */
export function guessSummary(input, kind = 'means') {
  const columns = SUMMARY_COLUMNS[kind];
  const grid = rectangle(input);
  const readings = [false, true].map((transpose) => {
    const reading = { kind, ...headingsOf(transpose ? turned(grid) : grid, kind), transpose };
    const { heads, rows, problems } = summaryParts(grid, reading);
    const known = new Set(heads.filter((head) => columns.includes(head))).size;
    return { reading, heads, score: 2 * known + (heads.length === columns.length ? 2 : 0) + (rows.length > 1 ? 1 : 0) - 3 * problems.length };
  });
  const { reading, heads } = readings[1].score > readings[0].score ? readings[1] : readings[0];
  return { ...reading, roles: guessRoles(heads, kind) };
}

/** The reading with other headings: what each number is, is read again. */
export function readAgain(grid, reading) {
  return { ...reading, roles: guessRoles(summaryParts(grid, reading).heads, reading.kind ?? 'means') };
}

/** The groups read: { names, cells as texts in the order of the columns, problems, totalRow }. */
export function readSummary(grid, { roles, dropTotal = true, ...reading }) {
  const { names, rows, problems, totalRow } = summaryParts(grid, reading);
  const kept = names.map((_, index) => index).filter((index) => !(dropTotal && index === totalRow));
  return { names: kept.map((index) => names[index]), cells: kept.map((index) => SUMMARY_COLUMNS[reading.kind ?? 'means'].map((role) => rows[index][roles.indexOf(role)] ?? '')), problems, totalRow };
}

/** The table with the groups read. */
export function fromSummary(kind, { names, cells }) {
  return names.reduce((table, name, row) => (name ? putName(table, 'rows', row, name) : table), putCells(emptyTable(kind), cells).table);
}
