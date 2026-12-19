import test from 'node:test';
import assert from 'node:assert/strict';
import { lm } from '@numero-uno-jpn/rstats/tests';
import { coefPlotData } from '@numero-uno-jpn/rstats/plot';

test('regression coefficient plot data comes from rStats.js with confidence limits', () => {
  const fit = lm([1, 2, 3, 4, 5], [2, 4, 5, 4, 6]);
  const plot = coefPlotData(fit, { level: 0.9, intercept: false });
  assert.equal(plot.meta.xLabel, 'Estimate');
  assert.equal(plot.layers.coefficients.length, 1);
  const [coefficient] = plot.layers.coefficients;
  assert.equal(coefficient.term, 'x1');
  assert.ok(Number.isFinite(coefficient.estimate));
  assert.ok(Number.isFinite(coefficient.lower));
  assert.ok(Number.isFinite(coefficient.upper));
  assert.ok(coefficient.lower <= coefficient.estimate);
  assert.ok(coefficient.estimate <= coefficient.upper);
  assert.equal(coefficient.y, 1);
});
