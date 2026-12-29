// The data analysed are the data the user means: reading files, converting columns, names in expressions, missing values.
import test from 'node:test';
import assert from 'node:assert/strict';
import { computed, ref } from 'vue';
import * as io from '@numero-uno-jpn/rstats/io';
import { useDatasetEditing } from '../src/composables/useDatasetEditing.js';
import { buildImportedRows, makeVariables, originalNames, readByExtension, readDelimitedSafely, tidyExcelDates } from '../src/services/rstats-io.js';
import { buildAnalysisDataset, valuesInUse } from '../src/services/data-definitions.js';
import { applyRowFilter } from '../src/services/row-filter.js';
import { mergeWorksheetRows } from '../src/services/worksheet-sync.js';
import { formatTemporalValue } from '../src/services/temporal-display.js';
import { loadCore } from '../src/services/transforms/derived-columns.js';
import { joined } from '../src/services/transforms/reshape.js';
import { serializeCsv } from '../src/data/csv.js';
import { validateDataset } from '../src/data/validation.js';

const core = await loadCore();
function readText(text, options = {}, extension = 'csv') {
  const bytes = new TextEncoder().encode(text).buffer;
  const { result: first, kind } = readByExtension(io, bytes, extension, options);
  const result = readDelimitedSafely(io, bytes, extension, options, first);
  originalNames(io, bytes, extension, options, result);
  const variables = makeVariables(result, kind, options);
  const { rows } = buildImportedRows(result, variables, kind, options);
  return { variables, rows, warnings: result.warnings, column: (name) => rows.map((row) => row[name]), type: (name) => variables.find((item) => item.name === name).type };
}
const column = (name, type = 'number', more = {}) => ({ id: name, name, label: name, type, role: type === 'text' ? 'nominal' : 'continuous', ...more });
function setup(variables, rows, { selected = 0, rowFilter } = {}) {
  const dataset = ref({ id: 'd', name: 'd', revision: 1, variables, rows: rows.map((row, i) => ({ __rowId: 'r' + i, ...row })), ...(rowFilter ? { rowFilter: { expression: rowFilter } } : {}) });
  const editing = useDatasetEditing({
    dataset, markBlocksStale: () => ({ affectedIds: [], affected: [] }), notebookCopy: ref({}), scheduleRecalculation() {}, section: ref('data'),
    selectedVariable: computed(() => dataset.value.variables[selected]), selectedVariableId: ref(''), t: (key) => key, worksheetRef: ref(null), locale: ref('en'),
  });
  return { dataset, editing, values: (name) => dataset.value.rows.map((row) => row[name]), kept: () => buildAnalysisDataset(dataset.value).dataset.rows.map((row) => row.__rowId) };
}

test('a separator too many at the end of every row does not move the columns', () => {
  const read = readText('a,b,c\n1,2,3,\n4,5,6,\n');
  assert.deepEqual([read.column('a'), read.column('b'), read.column('c')], [[1, 4], [2, 5], [3, 6]]);
  assert.ok(read.warnings.some((text) => /separator/.test(text)));
  const words = readText('id,x\n007,2,\n012,5,\n');
  assert.deepEqual([words.column('id'), words.column('x')], [['007', '012'], [2, 5]]);
});

test('row names, asked for or in a file of R, are read as before', () => {
  const written = readText('"a","b"\n"r1",1,2\n"r2",3,4\n');
  assert.deepEqual([written.column('a'), written.column('b')], [[1, 3], [2, 4]]);
  const asked = readText('n,a,b\nr1,1,\nr2,3,\n', { delimited: { rowNames: 1 } });
  assert.deepEqual(asked.column('a'), [1, 3]);
});

test('long and zero-padded numbers are names: they stay as they are written', () => {
  const read = readText('id,no,x,d\n1234567890123456789,0012,1.5,0.05\n1234567890123456788,12,2,10\nNA,,3,0\n');
  assert.deepEqual(read.column('id'), ['1234567890123456789', '1234567890123456788', null]);
  assert.deepEqual(read.column('no').slice(0, 2), ['0012', '12']);
  assert.deepEqual([read.type('id'), read.type('no'), read.type('x')], ['text', 'text', 'number']);
  assert.deepEqual([read.column('x'), read.column('d')], [[1.5, 2, 3], [0.05, 10, 0]]);
  assert.ok(read.warnings.some((text) => text.includes('id, no')));
});

test('Excel days have no time; the clock time of a file is shown as it is', () => {
  const read = (values) => tidyExcelDates({ columns: [{ name: 'day', type: 'date' }], data: { day: values } });
  const days = read(['2024-01-05T00:00:00Z', null, '2024-01-06T00:00:00Z']);
  assert.deepEqual(days.data.day, ['2024-01-05', null, '2024-01-06']);
  assert.equal(applyRowFilter(days.data.day.map((day) => ({ day })), [column('day', 'text')], 'day <= "2024-01-06"').rows.length, 2);
  const times = read(['2024-01-05T10:30:00Z', '2024-01-06T00:00:00Z']);
  assert.deepEqual(times.data.day, ['2024-01-05T10:30:00Z', '2024-01-06T00:00:00Z']);
  assert.equal(makeVariables({ ...times, levels: {} }, 'xlsx')[0].source.type, 'datetime');
  assert.match(formatTemporalValue('2024-01-05T10:30:00Z', 'datetime', 'en'), /10:30/);
});

test('empty cells of a text column are missing in every analysis', () => {
  const variables = [column('g', 'text'), column('x')];
  const rows = [{ g: 'A', x: 1 }, { g: '', x: 2 }, { g: ' ', x: 3 }, { g: null, x: 4 }];
  const { dataset } = buildAnalysisDataset({ variables, rows });
  assert.deepEqual(dataset.rows.map(({ g }) => g), ['A', null, null, null]);
  assert.equal(rows[1].g, '', 'the source data stay');
});

test('a column hidden from the lists keeps its missing codes for the row filter', () => {
  const [age, x] = [column('age', 'number', { missingCodes: ['99'], excluded: true }), column('x')];
  const { dataset } = buildAnalysisDataset({ variables: [x], allVariables: [age, x], rows: [{ age: 99, x: 1 }, { age: 60, x: 2 }], rowFilter: { expression: 'age > 50' } });
  assert.deepEqual(dataset.rows.map((row) => row.x), [2]);
});

test('an edit of one cell leaves the stored values of the others alone', () => {
  const variables = [column('g', 'text'), column('x')];
  const [row] = mergeWorksheetRows([['r', '', '5']], variables, [{ __rowId: 'r', g: null, x: 1 }]);
  assert.deepEqual([row.g, row.x], [null, 5]);
  const typed = (value) => mergeWorksheetRows([['r', 'a', value]], variables, [{ __rowId: 'r', g: 'a', x: 1 }])[0].x;
  assert.deepEqual([' ', '１２', ' 3 ', '1e3', '0x10', 'abc'].map(typed), [null, 12, 3, 1000, '0x10', 'abc']);
});

test('cells typed into the sheet fit their column, and the data can be saved', () => {
  const { dataset, editing, values } = setup([column('n', 'integer', { missingCodes: ['none'] })], [{ n: 1 }, { n: 2 }, { n: 3 }]);
  const type = (index, value) => editing.onWorksheetChange(dataset.value.rows.map((row, i) => (i === index ? { ...row, n: value } : { ...row })));
  type(0, 2.5);
  assert.equal(dataset.value.variables[0].type, 'number');
  type(1, 'none');
  type(2, 'abc');
  assert.deepEqual(values('n'), [2.5, 'none', null]);
  assert.deepEqual(validateDataset(dataset.value), []);
  // Written as a number, but larger than any there is.
  type(0, '1e309');
  assert.deepEqual(values('n'), [null, 'none', null]);
  assert.deepEqual(validateDataset(dataset.value), []);
});

test('TRUE and FALSE in a column are read as in R', () => {
  const rows = [{ flag: 'TRUE' }, { flag: 'FALSE' }, { flag: null }];
  const keep = (expression) => applyRowFilter(rows, [column('flag', 'text')], expression).rows.map(({ flag }) => flag);
  assert.deepEqual(keep('flag == TRUE'), ['TRUE']);
  assert.deepEqual(keep('flag != TRUE'), ['FALSE']);
  assert.deepEqual(keep('!flag'), ['FALSE']);
  assert.deepEqual(keep('flag'), ['TRUE']);
  assert.deepEqual(keep('flag %in% c(TRUE)'), ['TRUE']);
  assert.deepEqual(keep('flag == "TRUE"'), ['TRUE']);
  const stages = [1, 2, 3].map((T) => ({ T }));
  assert.deepEqual(applyRowFilter(stages, [column('T')], 'T != 2').rows.map(({ T }) => T), [1, 3], 'a column T comes before the short TRUE');
});

test('text is converted to numbers with the decimal sign it uses', () => {
  const convert = (texts) => {
    const { editing, dataset, values } = setup([column('v', 'text')], texts.map((v) => ({ v })));
    editing.convertVariableValues('v', 'number');
    assert.ok(['number', 'integer'].includes(dataset.value.variables[0].type));
    return values('v');
  };
  assert.deepEqual(convert(['1,5', '12,5', ' ', '1.234,5']), [1.5, 12.5, null, 1234.5]);
  assert.deepEqual(convert(['1,234', '１２', '-5']), [1234, 12, -5]);
  assert.deepEqual(convert(['3 kg', '4']), [null, 4]);
});

test('a type changed to numbers takes blanks as missing', () => {
  const { editing, values } = setup([column('v', 'text')], [{ v: '1' }, { v: ' ' }, { v: '2' }]);
  editing.updateVariableType('number');
  assert.deepEqual(values('v'), [1, null, 2]);
  const hex = setup([column('v', 'text')], [{ v: '0x1F' }]);
  hex.editing.updateVariableType('number');
  assert.deepEqual(hex.values('v'), ['0x1F']);
});

test('the row filter keeps its columns when columns get new names', () => {
  const { dataset, editing, kept } = setup([column('x')], [{ x: 1 }, { x: 2 }]);
  const recipe = { op: 'expression', sources: ['x'], params: { expression: 'x * 2' } };
  const [made] = editing.createDerivedColumns([{ name: 'dbl', recipe }]);
  editing.commitDatasetChange({ ...dataset.value, rowFilter: { expression: 'dbl > 2' } });
  editing.updateDerivedColumn(made.id, { name: 'twice', recipe });
  assert.equal(dataset.value.rowFilter.expression, 'twice > 2');
  assert.deepEqual(kept(), ['r1']);
});

test('no column takes the name another one is shown or read with', () => {
  const variables = [column('A'), column('age..y.', 'number', { label: 'age (y)' }), column('B', 'number', { label: 'Weight' })];
  const { dataset, editing, kept } = setup(variables, [{ A: 100, 'age..y.': 5, B: 1 }, { A: 1, 'age..y.': 50, B: 2 }], { rowFilter: 'age (y) > 10 & Weight > 1' });
  assert.deepEqual(kept(), ['r1']);
  editing.updateVariableName('age (y)');
  assert.equal(dataset.value.variables[0].name, 'A');
  // A label that only describes its column may be taken; the filter goes on reading its own column.
  editing.updateVariableName('Weight');
  assert.equal(dataset.value.variables[0].name, 'Weight');
  assert.deepEqual(kept(), ['r1']);
});

test('summaries of a column leave its missing codes out', () => {
  assert.deepEqual(valuesInUse(column('x', 'number', { missingCodes: ['-99'] }), [{ x: 1 }, { x: -99 }, { x: null }]), [1, null, null]);
});

test('a joined key with decimals makes the column one of decimals', () => {
  const data = (values, extra) => ({ id: 'd', name: 'd', variables: [column('k', extra)], rows: values.map((k, i) => ({ __rowId: 'r' + i, k })) });
  const { dataset } = joined(data([1], 'integer'), data([1, 2.5], 'number'), { keys: [['k', 'k']], keep: 'all' }, core);
  assert.equal(dataset.variables[0].type, 'number');
  assert.deepEqual(validateDataset(dataset), []);
});

test('a file written and read again has the names shown and the zeros of its IDs', () => {
  const variables = [column('年齢..歳.', 'number', { label: '年齢 (歳)' }), column('id', 'text')];
  const text = serializeCsv({ variables, rows: [{ '年齢..歳.': 40, id: '007' }, { '年齢..歳.': 50, id: '012' }] }).join('\n');
  assert.equal(text.split('\n')[0], '年齢 (歳),id');
  const read = readText(text);
  assert.deepEqual([read.variables[0].label, read.column('id')], ['年齢 (歳)', ['007', '012']]);
});

test('only whole numbers with a leading zero are names: padded decimals are amounts, columns of one name are apart', () => {
  const padded = readText('v,w\n0012.5,1\n0013,2\n');
  assert.deepEqual([padded.column('v'), padded.type('v')], [[12.5, 13], 'number']);
  const twice = readText('a,a\n001,1\n002,2\n');
  assert.deepEqual(twice.variables.map(({ type }) => type), ['text', 'integer']);
  assert.deepEqual(twice.rows.map((row) => twice.variables.map(({ name }) => row[name])), [['001', 1], ['002', 2]]);
});

test('a separator too many: decimal commas and the names of the other columns are read as without it', () => {
  const comma = readText('a;b;c\n1,5;2,5;3;\n4,5;5;6;\n', {}, 'csv2');
  assert.deepEqual([comma.column('a'), comma.type('a'), comma.column('b')], [[1.5, 4.5], 'number', [2.5, 5]]);
  const names = readText('a,id\n1,007,\n4,012,\n');
  assert.deepEqual([names.column('a'), names.column('id')], [[1, 4], ['007', '012']]);
});

test('leading zeros stay in a file of UTF-16 and in full-width digits', () => {
  const text = '\ufeffid,x\n001,1\n002,2\n';
  const bytes = Uint16Array.from(text, (ch) => ch.charCodeAt(0)).buffer;
  const { result } = readByExtension(io, bytes, 'csv', {});
  assert.deepEqual(readDelimitedSafely(io, bytes, 'csv', {}, result).data.id, ['001', '002']);
  assert.deepEqual(readText('id,x\n００１,1\n００２,2\n').column('id'), ['００１', '００２']);
});

test('a text of spaces only is missing in the summaries of a column, as in the analyses', () => {
  const variable = column('g', 'text');
  const rows = [{ g: 'a' }, { g: ' ' }, { g: '' }, { g: null }];
  assert.deepEqual(valuesInUse(variable, rows).map((value) => value || null), ['a', null, null, null]);
  assert.deepEqual(buildAnalysisDataset({ variables: [variable], rows }).dataset.rows.map((row) => row.g), ['a', null, null, null]);
});

test('a measurement whose value labels are only for missing values is a measurement', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const extension of ['sav', 'por', 'dta']) {
    const bytes = new Uint8Array(await readFile(new URL('fixtures/reader/survey.' + extension, import.meta.url)));
    const { result, kind } = readByExtension(io, bytes, extension, {});
    const role = (name) => makeVariables(result, kind).find((item) => item.name === name).role;
    assert.deepEqual([role('age'), role('sex')], ['continuous', 'nominal'], extension);
  }
});

test('the letters NA in a column of text: missing values that are said, or text when asked', () => {
  const file = 'id,region,x\n1,NA,1\n2,EU,NA\n3,"NA",3\n4,,4\n';
  const bytes = new TextEncoder().encode(file).buffer;
  const read = (options) => readDelimitedSafely(io, bytes, 'csv', options, readByExtension(io, bytes, 'csv', options).result);
  const missing = read({});
  assert.deepEqual(missing.data.region, [null, 'EU', null, '']);
  assert.deepEqual(missing.naText, { columns: [{ name: 'region', count: 2 }], kept: false });
  const kept = read({ naText: true });
  assert.deepEqual(kept.data.region, ['NA', 'EU', 'NA', '']);
  assert.deepEqual(kept.data.x, [1, null, 3, 4]);
  assert.equal(kept.naText.kept, true);
  // Numbers alone, and words that contain the letters, need no question.
  assert.equal(readText('x,y\n1,NA\nNA,2\n').warnings.length, 0);
  const plain = new TextEncoder().encode('a\nNANCY\nDNA\n').buffer;
  assert.equal(readDelimitedSafely(io, plain, 'csv', {}, readByExtension(io, plain, 'csv', {}).result).naText, undefined);
});
