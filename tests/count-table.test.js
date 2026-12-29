import test from 'node:test';
import assert from 'node:assert/strict';
import { activeSize, changeKind, countsOf, emptyTable, fromPasted, putCells, putName, readCount, readNumber, shownSize, tableNames, tableProblem } from '../src/services/count-table.js';
import { expandSpans, guessReading, isPlainNumbers, readCell, readPastedText, readTable } from '../src/services/pasted-table.js';

const fallback = (side, index) => `${side}${index + 1}`;
const typed = (block, kind) => putCells(emptyTable(kind), block).table;

test('the part in use grows to the last cell filled in, and its empty cells count as 0', () => {
  const table = putCells(putCells(emptyTable(), [['12']]).table, [['7']], 1, 2).table;
  assert.deepEqual(activeSize(table), { rows: 2, columns: 3 });
  assert.deepEqual(countsOf(table, fallback).counts, [[12, 0, 0], [0, 0, 7]]);
  assert.deepEqual(table.cells, [[12], ['', '', 7]], 'the zeros are not written into the table');
  // Clearing the far cell takes the zeros away with it.
  assert.deepEqual(countsOf(putCells(table, [['']], 1, 2).table, fallback).counts, [[12]]);
});

test('a square table keeps rows and columns, and their names, together', () => {
  const table = putName(putCells(emptyTable('paired'), [['5']], 0, 2).table, 'rows', 1, '改善');
  assert.deepEqual(activeSize(table), { rows: 3, columns: 3 });
  assert.deepEqual(countsOf(table, fallback), { rows: ['both1', '改善', 'both3'], columns: ['both1', '改善', 'both3'], counts: [[0, 0, 5], [0, 0, 0], [0, 0, 0]], n: 5 });
});

test('the table shows 6 × 6 and always room for one more, up to 20', () => {
  assert.deepEqual(shownSize(emptyTable()), { rows: 6, columns: 6 });
  assert.deepEqual(shownSize(typed([Array(8).fill('1')])), { rows: 6, columns: 9 });
  const large = putCells(emptyTable(), Array.from({ length: 25 }, () => ['1']));
  assert.deepEqual([shownSize(large.table).rows, large.cut], [20, true]);
  assert.deepEqual(shownSize(emptyTable('accuracy')), { rows: 2, columns: 2 });
});

test('numbers are read as people write them', () => {
  assert.deepEqual(['１２', '1,234', ' 7\u00a0', '１，２３４', '10,20', '12abc', '0x10', '1,23'].map(readNumber), [12, 1234, 7, 1234, NaN, NaN, NaN, NaN]);
  assert.deepEqual(readCount('-3'), { value: 0, problem: 'range' });
  assert.deepEqual(readCount('2.5'), { value: '', problem: 'notWhole' });
  assert.deepEqual(putCells(emptyTable(), [['x', '3']]).problems, [{ text: 'x', problem: 'notNumber' }]);
});

test('names given twice are told apart', () => {
  const table = putName(putName(typed([['1', '2']]), 'columns', 0, 'A'), 'columns', 1, 'A');
  assert.deepEqual(tableNames(table, fallback).columns.slice(0, 3), ['A', 'A (2)', 'columns3']);
});

test('what keeps a table from being calculated', () => {
  assert.equal(tableProblem(emptyTable()), 'empty');
  assert.equal(tableProblem(typed([['1', '2']])), 'needTwo');
  assert.equal(tableProblem(typed([['1', ''], ['2', '0']])), 'emptyLine');
  assert.equal(tableProblem(typed([['1', '2'], ['3', '4']])), null);
  assert.equal(tableProblem(typed([['1', '2'], ['', '']], 'paired')), null);
});

test('another kind of table never drops numbers', () => {
  const wide = typed([['1', '2', '3'], ['4', '5', '6']]);
  assert.deepEqual([changeKind(wide, 'paired').problem, changeKind(wide, 'accuracy').problem], ['square', 'twoByTwo']);
  const square = putName(typed([['1', '2'], ['3', '4']], 'paired'), 'columns', 0, 'Yes');
  assert.deepEqual(changeKind(square, 'cross').table.rowNames, ['Yes']);
});

test('copied text: tabs, thousands, commas, spaces', () => {
  assert.deepEqual(readPastedText('1,234\t5\r\n6\t7\r\n').grid, [['1,234', '5'], ['6', '7']]);
  assert.deepEqual(readPastedText('1,234\n567'), { grid: [['1,234'], ['567']], thousands: true });
  assert.deepEqual(readPastedText('10,20\n30,40').grid, [['10', '20'], ['30', '40']]);
  assert.deepEqual(readPastedText('A 12 10\nB 3 12').grid, [['A', '12', '10'], ['B', '3', '12']]);
  assert.deepEqual(readPastedText('"a, b",1\n"c ""d""",2').grid, [['a, b', '1'], ['c "d"', '2']]);
});

test('a cell of a paper: the count comes first', () => {
  assert.deepEqual(['12 (34%)', '12 (34.5)', '12/35', '12/35 (34%)', '１２人', '1,234 [5%]', '–', ''].map((text) => readCell(text).count), [12, 12, 12, 12, 12, 1234, '', '']);
  assert.deepEqual(['34%', '-3', '2.5', 'abc', '10,20'].map((text) => readCell(text).problem), ['percent', 'negative', 'notWhole', 'notNumber', 'notNumber']);
});

test('a table with headings, totals and percentages', () => {
  const grid = [['', 'Cured', 'Not cured', 'Total'], ['Drug A', '12 (55%)', '10 (45%)', '22'], ['Drug B', '3 (20%)', '12 (80%)', '15'], ['Total', '15', '22', '37']];
  const reading = guessReading(grid);
  assert.deepEqual(reading, { headerRows: 1, nameColumns: 1, dropRow: 3, dropColumn: 3 });
  assert.deepEqual(readTable(grid, reading), { rowNames: ['Drug A', 'Drug B'], columnNames: ['Cured', 'Not cured'], counts: [[12, 10], [3, 12]], problems: [] });
  assert.deepEqual(readTable(grid, reading, { transpose: true }).counts, [[12, 3], [10, 12]]);
  // Totals that do not add up stay, for the user to see.
  assert.equal(guessReading(grid.with(3, ['Total', '15', '22', '38'])).dropRow, -1);
});

test('a line that is a sum by chance is kept', () => {
  assert.deepEqual(guessReading([['', 'x', 'y'], ['a', '1', '5'], ['b', '2', '3'], ['c', '3', '8']]), { headerRows: 1, nameColumns: 1, dropRow: -1, dropColumn: -1 });
});

test('columns of percentages, headings of numbers and unreadable cells', () => {
  const grid = [['', 'n', '%'], ['A', '12', '34%'], ['B', '3', '9%']];
  assert.deepEqual(readTable(grid, guessReading(grid)).columnNames, ['n']);
  assert.equal(guessReading([['', '2024', '2025'], ['A', '12', '3'], ['B', '3', '9']]).headerRows, 1);
  const bad = [['', 'x', 'y'], ['A', '12', '34%'], ['B', '3', '9']];
  assert.deepEqual(readTable(bad, guessReading(bad)).problems, [{ row: 2, column: 3, text: '34%', problem: 'percent' }]);
  assert.equal(isPlainNumbers([['1', ''], ['1,234', '4']]), true);
  assert.equal(isPlainNumbers([['1', '2%']]), false);
});

test('merged cells: a heading names each column it covers, a number is counted once', () => {
  assert.deepEqual(expandSpans([
    [{ text: 'Group', rowspan: 2 }, { text: 'Outcome', colspan: 2 }],
    [{ text: 'Yes' }, { text: 'No' }],
    [{ text: 'A' }, { text: '5', colspan: 2 }],
  ]), [['Group', 'Outcome', 'Outcome'], ['Group', 'Yes', 'No'], ['A', '5', '']]);
});

test('a pasted table far too long is read, so that its size can be refused', () => {
  const lines = (text) => Array(200000).fill(text).join(String.fromCharCode(10));
  for (const text of ['1' + String.fromCharCode(9) + '2', 'a,2']) assert.deepEqual([readPastedText(lines(text)).grid.length, readPastedText(lines(text)).grid[0].length], [200000, 2]);
});

test('a pasted square table: the rows come into the order of the columns, and one list of names is enough', () => {
  const read = (...lines) => { const grid = lines.map((line) => line.split(',')); return countsOf(fromPasted({ kind: 'paired', groups: 'rows' }, readTable(grid, guessReading(grid))), fallback); };
  assert.deepEqual(read(',No,Yes', 'Yes,5,40', 'No,30,12'), { rows: ['No', 'Yes'], columns: ['No', 'Yes'], counts: [[30, 12], [5, 40]], n: 87 });
  assert.deepEqual(read('Yes,40,5', 'No,12,30').columns, ['Yes', 'No']);
  // Other names on the two sides: as they are written.
  assert.deepEqual(read(',after no,after yes', 'before no,30,12', 'before yes,5,40').counts, [[30, 12], [5, 40]]);
});
