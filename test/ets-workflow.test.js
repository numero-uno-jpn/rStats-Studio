import test from 'node:test';
import assert from 'node:assert/strict';
import { ets, forecastEts, checkresiduals, accuracy, acf, pacf } from '@numero-uno-jpn/rstats/timeseries';

test('guided ETS options fit a bounded automatic model and produce forecast intervals', () => {
  const values = Array.from({ length: 36 }, (_, i) => {
    const seasonal = 1 + 0.16 * Math.sin((2 * Math.PI * i) / 12) + 0.05 * Math.cos((2 * Math.PI * i) / 6);
    return (82 + 0.42 * i + 3.5 * Math.sin(i * 0.73)) * seasonal;
  });
  const fit = ets(values, { frequency:12, model:'ZZN', damped:false, ic:'aicc', optCrit:'lik', nmse:3 });
  const forecast = forecastEts(fit, { h:12, level:[95], biasadj:false });
  assert.match(fit.method, /^ETS\(/);
  assert.equal(fit.spec.m, 1, 'the ZZN model has no seasonal component');
  assert.equal(forecast.mean.length, 12);
  assert.equal(forecast.lower.length, 12);
  assert.equal(forecast.upper.length, 12);
  const ljungBox = checkresiduals(fit.residuals, { frequency:12, df:0 });
  const diagnostics = accuracy({ y:fit.x, fitted:fit.fitted }, { frequency:12 });
  const residualAcf = acf(fit.residuals, { lagMax:12, naAction:'pass', ci:0.95 });
  const residualPacf = pacf(fit.residuals, { lagMax:12, naAction:'pass' });
  assert.ok(Number.isFinite(ljungBox.pValue));
  assert.ok(Number.isFinite(diagnostics.training.RMSE));
  assert.equal(residualAcf.acf.length, 13);
  assert.equal(residualPacf.acf.length, 12);
  assert.ok(forecast.mean.every(Number.isFinite));
});
