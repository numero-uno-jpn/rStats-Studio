// The first screen, the columns on the cards of the log and a type that does not fit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { START_TEXTS } from '../src/i18n/start-guide.js';
import { cardColumns, cardColumnsText } from '../src/services/card-columns.js';

test('the words of the first screen are there in the 8 languages', () => {
  for (const [key, texts] of Object.entries(START_TEXTS)) {
    assert.equal(texts.length, 8, key);
    assert.ok(texts.every((text) => text.trim()), key);
  }
});

test('a card names its columns as they were at the calculation, without those of the row filter', () => {
  const variables = [{ id: 'a', name: 'sbp', label: 'Blood pressure' }, { id: 'b', name: 'group' }, { id: 'c', name: 'age' }];
  const dataset = { id: 'd', variables };
  const dependencies = { columnIds: ['a', 'b', 'c'], filterOnlyColumnIds: ['c'] };
  assert.deepEqual(cardColumns({ dependencies, datasetId: 'd' }, dataset), ['Blood pressure', 'group']);
  const inputSnapshot = { dataset: { variables: [{ id: 'a', name: 'before' }, variables[1]] } };
  assert.deepEqual(cardColumns({ dependencies, inputSnapshot, datasetId: 'other' }, dataset), ['before', 'group']);
  assert.deepEqual(cardColumns({ dependencies, datasetId: 'other' }, dataset), []);
  assert.deepEqual(cardColumns({ dependencies: { ...dependencies, datasetWide: true } }, dataset), []);
  assert.deepEqual(cardColumns({}, dataset), []);
});

test('two columns are crossed, more are listed and counted', () => {
  assert.equal(cardColumnsText(['x', 'g']), 'x × g');
  assert.equal(cardColumnsText(['x']), 'x');
  assert.equal(cardColumnsText(['a', 'b', 'c', 'd', 'e']), 'a, b, c, +2');
});
