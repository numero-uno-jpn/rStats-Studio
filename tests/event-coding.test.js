import test from 'node:test';
import assert from 'node:assert/strict';
import { codeEvents, distinctValues, storedEventValue, suggestEventValue, toEventIndicator } from '../src/services/event-coding.js';

test('distinct values keep first-appearance order and skip missing values', () => {
  const rows = [{ s: 'alive' }, { s: '' }, { s: 'dead' }, { s: null }, { s: 'alive' }, { s: NaN }];
  assert.deepEqual(distinctValues(rows, 's'), ['alive', 'dead']);
});

test('only recognised values are suggested as the event; never the first value by default', () => {
  assert.equal(suggestEventValue([0, 1]), '1');
  assert.equal(suggestEventValue(['alive', 'Dead']), 'Dead');
  assert.equal(suggestEventValue(['なし', 'あり']), 'あり');
  assert.equal(suggestEventValue(['censored', 'relapse']), null);
  assert.equal(suggestEventValue([2, 1]), '1');
  assert.equal(suggestEventValue([2, 3]), null);
});

test('event indicator: chosen value is 1, the other value 0, missing stays missing', () => {
  assert.equal(toEventIndicator('dead', 'dead'), 1);
  assert.equal(toEventIndicator('alive', 'dead'), 0);
  assert.equal(toEventIndicator(1, '1'), 1);
  assert.equal(toEventIndicator('', 'dead'), null);
  assert.deepEqual(codeEvents(['dead', 'alive', null, 'dead'], 'dead'), [1, 0, null, 1]);
  assert.deepEqual(codeEvents([2, 1, 1], '2'), [1, 0, 0]);
});

test('codeEvents rejects a missing choice, an unobserved value and more than two values', () => {
  assert.throws(() => codeEvents([0, 1], ''), { code: 'eventValueRequired' });
  assert.throws(() => codeEvents([0, 1], 'dead'), { code: 'eventValueNotObserved' });
  assert.throws(() => codeEvents([0, 1, 2], '1'), { code: 'statusTooManyValues' });
});

test('records saved before the option existed keep 1 = event', () => {
  assert.equal(storedEventValue({}, 'survivalEventValue'), '1');
  assert.equal(storedEventValue({ survivalEventValue: '' }, 'survivalEventValue'), '');
  assert.equal(storedEventValue({ survivalEventValue: 'dead' }, 'survivalEventValue'), 'dead');
});
