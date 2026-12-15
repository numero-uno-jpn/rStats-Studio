import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFrequencyTable } from '../src/services/frequencies.js';
import { loadRStats } from '../src/services/rstats.js';

test('delegates categorical counts to rStats.js and preserves first-seen order for ties', async () => {
  const api = await loadRStats();
  const result = buildFrequencyTable(['A', 'B', 'A', null, '', 'C', 'B'], api.core.table);
  assert.equal(result.n, 5);
  assert.equal(result.missing, 2);
  assert.deepEqual(result.rows, [
    { level: 'A', count: 2, percent: 40 },
    { level: 'B', count: 2, percent: 40 },
    { level: 'C', count: 1, percent: 20 },
  ]);
});

test('returns an empty table safely when every value is missing', async () => {
  const api = await loadRStats();
  assert.deepEqual(buildFrequencyTable([null, '', undefined], api.core.table), { n: 0, missing: 3, rows: [] });
});

test('keeps numeric and text category labels distinct', async () => {
  const api = await loadRStats();
  const result = buildFrequencyTable([1, '1', 1, '1'], api.core.table);
  assert.deepEqual(result.rows, [
    { level: '1', count: 2, percent: 50 },
    { level: '1', count: 2, percent: 50 },
  ]);
});

test('refuses to calculate frequencies without the engine API', () => {
  assert.throws(() => buildFrequencyTable(['A', 'B']), /rStats.js table/);
});
