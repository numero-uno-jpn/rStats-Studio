import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyDataset, hasNoData } from '../src/data/empty.js';
import { validateDataset } from '../src/data/validation.js';
import { DATA_FILE_TEXTS } from '../src/i18n/data-files.js';
import { needsData } from '../src/services/analysis-rows.js';
import { filteredRows, notSaved, TEXT_FORMATS, textFile } from '../src/services/text-export.js';

const dataset = {
  name: 'Trial', rowFilter: { expression: 'dose > 1' },
  variables: [
    { id: 'a', name: 'dose', label: 'Dose (mg)', type: 'number', role: 'continuous', missingCodes: ['-9'] },
    { id: 'b', name: '体重 (kg)', label: '体重 (kg)', type: 'factor', role: 'ordinal', levels: ['low', 'high'], excluded: true },
  ],
  rows: [{ __rowId: '1', __sourceRowName: 'x', dose: 1, '体重 (kg)': 'high' }, { __rowId: '2', __sourceRowName: 'y', dose: Infinity, '体重 (kg)': null }],
};

test('each format names what it does not save, and only what the data have', () => {
  assert.deepEqual(notSaved(dataset, 'csv'), ['label', 'type', 'levels', 'missing', 'excluded', 'filter']);
  assert.deepEqual(notSaved(dataset, 'json'), ['filter']);
  assert.deepEqual(notSaved({ variables: [{ name: 'x', label: 'x', type: 'number', role: 'continuous' }], rows: [] }, 'tsv'), ['type']);
  for (const format of TEXT_FORMATS) assert.ok(DATA_FILE_TEXTS[format] && DATA_FILE_TEXTS[format + '.note']);
});

test('JSON keeps the information on the columns, without internal ids', () => {
  const { filename, text } = textFile(dataset, 'json', { includeRowNames: true });
  assert.equal(filename, 'rstats-studio-data.json');
  assert.ok(!text.includes('__'));
  const { columns, rows, rowNames } = JSON.parse(text);
  assert.deepEqual(columns[0], { name: 'dose', label: 'Dose (mg)', type: 'number', measurementLevel: 'continuous', missingValues: ['-9'] });
  assert.deepEqual(columns[1].levels, ['low', 'high']);
  assert.equal(columns[1].notUsed, true);
  assert.deepEqual(rowNames, ['x', 'y']);
  assert.deepEqual(rows, [{ dose: 1, '体重 (kg)': 'high' }, { dose: 'Infinity', '体重 (kg)': null }]);
});

test('only the rows that the row filter leaves, with their values as they are', () => {
  const data = { ...dataset, rowFilter: { expression: 'dose < 5' }, rows: [{ __rowId: '1', dose: 1, '体重 (kg)': 'low' }, { __rowId: '2', dose: 9, '体重 (kg)': 'high' }] };
  assert.deepEqual(filteredRows(data).map((row) => row.dose), [1]);
  assert.equal(JSON.parse(textFile(data, 'json', { onlyFiltered: true }).text).rows.length, 1);
  assert.equal(JSON.parse(textFile(data, 'json').text).rows.length, 2);
  assert.ok(notSaved(data, 'csv', { onlyFiltered: true }).includes('filteredOut'));
  assert.equal(filteredRows({ ...data, rowFilter: null }), null);
});

test('CSV and TSV begin with a byte order mark', () => {
  assert.ok(textFile(dataset, 'csv').text.startsWith('\ufeffdose,'));
  assert.ok(textFile(dataset, 'tsv').text.startsWith('\ufeffdose\t'));
});

test('the state without data can be saved, but is not data to analyse', () => {
  const empty = createEmptyDataset();
  assert.ok(hasNoData(empty));
  assert.equal(validateDataset(empty).length, 1);
  assert.deepEqual(validateDataset(empty, { allowEmpty: true }), []);
  assert.equal(needsData('regression', {}), true);
});

test('the words are in all 8 languages', () => {
  for (const [key, texts] of Object.entries(DATA_FILE_TEXTS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every(Boolean), key);
  }
});
