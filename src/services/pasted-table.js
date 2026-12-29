// A table copied from a web page, a spreadsheet or a paper, read as counts (docs/UI_SPECIFICATION.ja.md §37).
import { isThousands, plainText, readNumber } from './count-table.js';
import { limitsOf } from './limits.js';

export const TOTAL = /^(合計|総計|総数|小計|計|全体|total|totals|sum|all|overall|grand total|gesamt|summe|insgesamt|total(es)?|suma|ensemble|somme|soma|总计|總計|合计|합계|총계|전체)$/i;

/** Rows of { text, colspan, rowspan } as a rectangle. A heading over several columns names each of them; a number stays in one. */
export function expandSpans(rows) {
  const grid = [];
  rows.forEach((row, i) => {
    grid[i] ??= [];
    let j = 0;
    for (const { text, colspan = 1, rowspan = 1 } of row) {
      while (grid[i][j] !== undefined) j += 1;
      for (let down = 0; down < Math.min(rowspan, rows.length - i); down += 1) {
        for (let along = 0; along < colspan; along += 1) {
          grid[i + down] ??= [];
          grid[i + down][j + along] = (down || along) && readCell(text).count !== undefined ? '' : text;
        }
      }
      j += colspan;
    }
  });
  return rectangle(grid);
}

export const rectangle = (grid) => {
  const width = Math.max(0, limitsOf(grid.map((row) => row.length))[1]);
  return grid.map((row) => Array.from({ length: width }, (_, j) => plainText(row[j]).replace(/\s+/g, ' ')))
    .filter((row) => row.some(Boolean));
};

/** The first table of copied HTML, or null. The page's scripts do not run: DOMParser makes an inert document. */
export function readPastedHtml(html, Parser = globalThis.DOMParser) {
  if (!html || !Parser || !/<table/i.test(html)) return null;
  const table = [...new Parser().parseFromString(html, 'text/html').querySelectorAll('table')].find((element) => element.rows.length);
  if (!table) return null;
  const span = (value) => Math.min(100, Math.max(1, Number(value) || 1));
  return expandSpans([...table.rows].map((row) => [...row.cells].map((cell) => {
    const copy = cell.cloneNode(true);
    // Footnote marks and hidden texts are not part of the value: "12<sup>a</sup>".
    copy.querySelectorAll('sup, style, script').forEach((element) => element.remove());
    copy.querySelectorAll('br').forEach((element) => element.replaceWith(' '));
    return { text: copy.textContent, colspan: span(cell.colSpan), rowspan: span(cell.rowSpan) };
  })));
}

function splitLines(text, separator) {
  const rows = [[]];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i += 1; } else if (char === '"') quoted = false; else cell += char;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === separator) { rows.at(-1).push(cell); cell = ''; } else if (char === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); } else cell += char;
  }
  rows.at(-1).push(cell);
  return rows;
}

/**
 * Copied text as rows of cells: { grid, thousands }. With tabs (a spreadsheet, most browsers) the tabs separate.
 * Without them "1,234" on every line is one number, not two (thousands: true, to tell the user);
 * otherwise commas, semicolons or runs of spaces separate.
 */
export function readPastedText(input) {
  const text = String(input ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  if (text.includes('\t')) return { grid: rectangle(splitLines(text, '\t')), thousands: false };
  const lines = text.split('\n').map(plainText).filter(Boolean);
  const number = (line) => !Number.isNaN(readNumber(line));
  if (lines.length && lines.every(number)) return { grid: rectangle(lines.map((line) => [line])), thousands: lines.some(isThousands) };
  const separator = [',', ';'].map((char) => [char, limitsOf(lines.map((line) => line.split(char).length))[0]]).sort((a, b) => b[1] - a[1])[0];
  if (separator?.[1] > 1) return { grid: rectangle(splitLines(lines.join('\n'), separator[0])), thousands: false };
  // "A  12  10": two spaces separate; one does too when the line is numbers after at most one word.
  const wide = lines.every((line) => /\S {2,}\S/.test(line));
  const simple = lines.every((line) => /^\S+( [\d.,()%/]+)+$/.test(line)) || lines.every((line) => line.split(' ').every(number));
  return { grid: rectangle(lines.map((line) => (wide ? line.split(/ {2,}/) : simple ? line.split(' ') : [line]))), thousands: false };
}

/** What a cell shows: { count } for "12", "12 (34%)", "12/35"; { problem }: 'percent', 'negative', 'notWhole', 'notNumber'. */
export function readCell(value) {
  const text = plainText(value);
  if (text === '' || /^[-—―.]+$/.test(text) || /^(na|n\/a|nd)$/i.test(text)) return { count: '' };
  const first = text.match(/^([+-]?[\d.,]*\d)\s*(?:人|名|例|件)?\s*(?:\(.*\)|\[.*\]|\/\s*[\d,]+(?:\s*\(.*\))?)?$/)?.[1];
  if (first === undefined) return { problem: /^[+-]?[\d.,]+\s*%$/.test(text) ? 'percent' : 'notNumber' };
  const count = readNumber(first);
  if (Number.isNaN(count)) return { problem: 'notNumber' };
  if (count < 0) return { problem: 'negative' };
  if (!Number.isInteger(count)) return { problem: 'notWhole' };
  return { count };
}

const isCount = (text) => typeof readCell(text).count === 'number';
const isWords = (text) => plainText(text) !== '' && readCell(text).problem === 'notNumber';

/** Whether every cell is a plain number or empty: put in without asking, unless it holds its own totals. */
export const isPlainNumbers = (grid) => grid.length > 0 && grid.flat().every((text) => !Number.isNaN(readNumber(text)));

/** The line (index) that is the sum of the others, last or first; -1 without one. */
function totalLine(lines) {
  if (lines.length < 3) return -1;
  const isSum = (index) => lines[index].some(Boolean) && lines[index].every((value, j) => (value || 0) === lines.reduce((sum, line, i) => (i === index ? sum : sum + (line[j] || 0)), 0));
  return [lines.length - 1, 0].find(isSum) ?? -1;
}

/**
 * How a copied table is probably to be read: { headerRows, nameColumns, dropRow, dropColumn } (counts of leading lines;
 * indexes of the totals in the grid, -1 for none). Totals are left out only when they add up.
 */
export function guessReading(grid) {
  const width = grid[0]?.length ?? 0;
  let headerRows = 0;
  while (headerRows < grid.length - 1 && grid[headerRows].slice(width > 1 ? 1 : 0).some(isWords) && !grid[headerRows].slice(1).every(isCount)) headerRows += 1;
  let nameColumns = 0;
  const body = grid.slice(headerRows);
  while (nameColumns < width - 1 && body.some((row) => isWords(row[nameColumns]))) nameColumns += 1;
  // Names on the left and numbers as headings (years, doses): the empty corner tells.
  if (!headerRows && nameColumns && plainText(grid[0][0]) === '') headerRows = 1;
  return { headerRows, nameColumns, ...findTotals(grid, { headerRows, nameColumns }) };
}

/** The totals of a grid read with these headings: { dropRow, dropColumn }, indexes in the grid or -1. */
export function findTotals(grid, { headerRows, nameColumns }) {
  const { rowAt, columnAt, counts, rowNames, columnNames } = bodyOf(grid, { headerRows, nameColumns, dropRow: -1, dropColumn: -1 });
  if (counts.flat().some((value) => value === null)) return { dropRow: -1, dropColumn: -1 };
  const row = totalLine(counts);
  const column = totalLine((counts[0] ?? []).map((_, j) => counts.map((line) => line[j])));
  // One line that happens to be a sum is a total only when it is called one; both ways at once is no accident.
  const both = row >= 0 && column >= 0;
  return {
    dropRow: row >= 0 && (both || TOTAL.test(rowNames[row])) ? rowAt[row] : -1,
    dropColumn: column >= 0 && (both || TOTAL.test(columnNames[column])) ? columnAt[column] : -1,
  };
}

function bodyOf(grid, { headerRows, nameColumns, dropRow, dropColumn }) {
  const width = grid[0]?.length ?? 0;
  const rowAt = grid.map((_, i) => i).filter((i) => i >= headerRows && i !== dropRow);
  // A column of percentages beside the counts says nothing new.
  const columnAt = Array.from({ length: width }, (_, j) => j).filter((j) => j >= nameColumns && j !== dropColumn
    && !(rowAt.length && rowAt.every((i) => readCell(grid[i][j]).problem === 'percent')));
  // Of several lines of headings the last is the name: "Outcome / Cured, Not cured".
  const name = (parts) => parts.map(plainText).filter(Boolean).at(-1) ?? '';
  return {
    rowAt,
    columnAt,
    rowNames: rowAt.map((i) => name(grid[i].slice(0, nameColumns))),
    columnNames: columnAt.map((j) => name(grid.slice(0, headerRows).map((row) => row[j]))),
    counts: rowAt.map((i) => columnAt.map((j) => { const { count, problem } = readCell(grid[i][j]); return problem ? null : count; })),
  };
}

/** The table of counts of a grid: { rowNames, columnNames, counts, problems: [{ row, column, text, problem }] } (row, column: from 1, in the grid). */
export function readTable(grid, reading, { transpose = false } = {}) {
  const { rowAt, columnAt, rowNames, columnNames, counts } = bodyOf(grid, reading);
  const problems = rowAt.flatMap((i) => columnAt.flatMap((j) => {
    const { problem } = readCell(grid[i][j]);
    return problem ? [{ row: i + 1, column: j + 1, text: grid[i][j].slice(0, 20), problem }] : [];
  }));
  return transpose
    ? { rowNames: columnNames, columnNames: rowNames, counts: columnAt.map((_, j) => counts.map((row) => row[j])), problems }
    : { rowNames, columnNames, counts, problems };
}
