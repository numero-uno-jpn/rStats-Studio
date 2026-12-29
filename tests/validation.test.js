import test from 'node:test';
import assert from 'node:assert/strict';
import { validateDataset } from '../src/data/validation.js';
import { createSampleDataset } from '../src/data/sample.js';
import { parseCsv } from '../src/data/csv.js';

const valid = () => ({
  id: 'd1',
  variables: [
    { id: 'v1', name: 'Age', type: 'integer', role: 'continuous' },
    { id: 'v2', name: 'Group', type: 'factor', role: 'nominal' },
  ],
  rows: [
    { __rowId: 'r1', Age: 45, Group: 'A' },
    { __rowId: 'r2', Age: null, Group: 'B' },
  ],
});

test('accepts a valid typed dataset with explicit missing values', () => {
  assert.deepEqual(validateDataset(valid()), []);
});

test('rejects non-finite and non-integer values in numeric columns', () => {
  const dataset = valid();
  dataset.rows[0].Age = 45.5;
  dataset.rows[1].Age = 'not numeric';
  const errors = validateDataset(dataset);
  assert.ok(errors.some((error) => error.includes('Non-integer')));
  assert.ok(errors.some((error) => error.includes('Non-numeric')));
});

test('rejects duplicate variable names and row identities', () => {
  const dataset = valid();
  dataset.variables[1].name = 'Age';
  dataset.rows[1].__rowId = 'r1';
  const errors = validateDataset(dataset);
  assert.ok(errors.some((error) => error.includes('Variable names must be unique')));
  assert.ok(errors.some((error) => error.includes('Row IDs must be present and unique')));
});

test('rejects continuous text variables and reserved internal names', () => {
  const dataset = valid();
  dataset.variables[0].name = '__rowId';
  dataset.variables[1].role = 'continuous';
  const errors = validateDataset(dataset);
  assert.ok(errors.some((error) => error.includes('reserved name')));
  assert.ok(errors.some((error) => error.includes('Continuous variables must use')));
});

test('no column can have a name under which a row keeps something else', () => {
  for (const name of ['__rowId', '__sourceRowName', '__importMeta', '__proto__']) {
    const dataset = valid();
    dataset.variables[1].name = name;
    assert.ok(validateDataset(dataset).some((error) => error.includes('reserved name')), name);
  }
});

test('built-in demonstration dataset satisfies the canonical schema', () => {
  assert.deepEqual(validateDataset(createSampleDataset()), []);
});

test('CSV parser output satisfies the canonical schema', () => {
  assert.deepEqual(validateDataset(parseCsv('subject_id,score,group\n001,4.5,A\n002,5.2,B')), []);
});
