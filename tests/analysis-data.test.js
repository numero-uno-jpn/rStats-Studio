import test from 'node:test';
import assert from 'node:assert/strict';
import { toAnalysisData } from '../src/services/analysisData.js';

test('maps arbitrary variable names to stable formula-safe columns', () => {
  const dataset = {
    variables: [
      { id: 'x-id', name: 'Age (years)' },
      { id: 'y-id', name: 'Follow-up score' },
    ],
    rows: [
      { 'Age (years)': 40, 'Follow-up score': 12 },
      { 'Age (years)': 50, 'Follow-up score': null },
    ],
  };
  const adapted = toAnalysisData(dataset);
  assert.deepEqual(adapted.data, { v1: [40, 50], v2: [12, null] });
  assert.equal(adapted.keyFor('x-id'), 'v1');
  assert.equal(adapted.keyFor('y-id'), 'v2');
  assert.throws(() => adapted.keyFor('missing'));
});
