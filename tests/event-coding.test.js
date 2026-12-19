import test from 'node:test';
import assert from 'node:assert/strict';
import { distinctValues, eventLevels, storedEventValue, suggestEventValue } from '../src/services/event-coding.js';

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

test('event levels: the other value first, the chosen value last, as observed in the data', () => {
  assert.deepEqual(eventLevels(['dead', 'alive', null, 'dead'], 'dead'), ['alive', 'dead']);
  assert.deepEqual(eventLevels([2, 1, 1], '2'), [1, 2]);
  assert.deepEqual(eventLevels([1, 1], '1')[1], 1, 'only events observed: a stand-in value takes the other place');
  assert.notEqual(eventLevels([1, 1], '1')[0], 1);
});

test('eventLevels rejects a missing choice, an unobserved value and more than two values', () => {
  assert.throws(() => eventLevels([0, 1], ''), { code: 'eventValueRequired' });
  assert.throws(() => eventLevels([0, 1], 'dead'), { code: 'eventValueNotObserved' });
  assert.throws(() => eventLevels([0, 1, 2], '1'), { code: 'statusTooManyValues' });
});

test('records saved before the option existed keep 1 = event', () => {
  assert.equal(storedEventValue({}, 'survivalEventValue'), '1');
  assert.equal(storedEventValue({ survivalEventValue: '' }, 'survivalEventValue'), '');
  assert.equal(storedEventValue({ survivalEventValue: 'dead' }, 'survivalEventValue'), 'dead');
});
