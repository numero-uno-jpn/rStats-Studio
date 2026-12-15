import assert from 'node:assert/strict';
import test from 'node:test';
import { formatTemporalValue } from '../src/services/temporal-display.js';

test('date values are localized for display without changing the source value', () => {
  assert.equal(formatTemporalValue('2024-01-02', 'date', 'en'), 'Jan 2, 2024');
  assert.equal(formatTemporalValue('2024-01-02', 'date', 'ja'), '2024年1月2日');
  assert.equal(formatTemporalValue('2024-01-02T00:00:00Z', 'date', 'en'), 'Jan 2, 2024');
});

test('datetime values include localized date and time', () => {
  // No offset: parsed as local time, so the expectation holds in any time zone.
  assert.equal(
    formatTemporalValue('2024-01-02T13:05:00', 'datetime', 'en'),
    'Jan 2, 2024, 1:05 PM',
  );
});

test('time values use locale-aware clock formatting', () => {
  assert.equal(formatTemporalValue('13:05:09', 'time', 'en'), '1:05:09 PM');
  assert.equal(formatTemporalValue('13:05', 'time', 'en'), '1:05 PM');
});

test('invalid, empty, numeric, and non-temporal values remain unchanged', () => {
  assert.equal(formatTemporalValue('2024-02-31', 'date', 'en'), '2024-02-31');
  assert.equal(formatTemporalValue('25:61:00', 'time', 'en'), '25:61:00');
  assert.equal(formatTemporalValue('', 'date', 'en'), '');
  assert.equal(formatTemporalValue(45293, 'date', 'en'), 45293);
  assert.equal(formatTemporalValue('2024-01-02', 'numeric', 'en'), '2024-01-02');
});
