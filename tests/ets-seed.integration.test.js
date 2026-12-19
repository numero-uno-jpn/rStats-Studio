import test from 'node:test';
import assert from 'node:assert/strict';
import * as timeSeries from '@numero-uno-jpn/rstats/timeseries';

test('rStats.js ETS simulation accepts a captured seed and reproduces prediction intervals', () => {
  const values = Array.from({ length: 36 }, (_, i) => {
    const seasonal = 1 + 0.16 * Math.sin((2 * Math.PI * i) / 12) + 0.05 * Math.cos((2 * Math.PI * i) / 6);
    return (82 + 0.42 * i + 3.5 * Math.sin(i * 0.73)) * seasonal;
  });
  const fit = timeSeries.ets(values, { frequency: 12, model: 'AAM', restrict: false });
  const first = timeSeries.forecastEts(fit, { h: 12, level: [95], seed: 123456 });
  const second = timeSeries.forecastEts(fit, { h: 12, level: [95], seed: 123456 });
  assert.equal(Array.isArray(first.variance), false);
  assert.deepEqual(first.lower, second.lower);
  assert.deepEqual(first.upper, second.upper);
  assert.deepEqual(first.mean, second.mean);
});
