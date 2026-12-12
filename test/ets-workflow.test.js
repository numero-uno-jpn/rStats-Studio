import test from 'node:test';
import assert from 'node:assert/strict';
import { ets, forecastEts, checkresiduals, accuracy, acf, pacf, tsCV, stl, mstl, ndiffs, nsdiffs, forecastArima, autoArima, forecastFromArima, meanf, rwf, naive, snaive, ses, holt, hw, thetaf, stlf, dmTest } from '@numero-uno-jpn/rstats/timeseries';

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


test('rolling-origin tsCV preserves early missing origins and scores each horizon with accuracy()', () => {
  const values = Array.from({ length:24 }, (_, i) => 40 + i * 0.7 + 2 * Math.sin((2 * Math.PI * i) / 12));
  const initialWindow = 12, horizon = 3, frequency = 12;
  let initialFit = null;
  const errors = tsCV(values, (training, h) => {
    if (training.length < initialWindow) return Array.from({ length:h }, () => NaN);
    const fit = ets(training, { frequency, model:'ZZN', damped:false, ic:'aicc' });
    if (training.length === initialWindow) initialFit = fit;
    return forecastEts(fit, { h }).mean;
  }, { h:horizon });
  assert.equal(errors.length, values.length);
  assert.ok(errors.slice(0, initialWindow - 1).every((row) => row.every(Number.isNaN)));
  assert.ok(initialFit);
  for (let k = 0; k < horizon; k++) {
    const observed = [], predicted = [];
    errors.forEach((row, origin) => {
      const error = row[k], actual = values[origin + k + 1];
      if (Number.isFinite(error) && Number.isFinite(actual)) { observed.push(actual); predicted.push(actual - error); }
    });
    const score = accuracy({ y:values.slice(0, initialWindow), fitted:initialFit.fitted }, {
      frequency, test:{ y:observed, forecast:predicted },
    });
    assert.ok(observed.length > 0);
    assert.ok(Number.isFinite(score.test.RMSE));
  }
});


test('STL and MSTL preserve component contracts and MSTL interpolates missing observations', () => {
  const values = Array.from({ length:36 }, (_, i) => 80 + 0.4 * i + 7 * Math.sin((2 * Math.PI * i) / 12));
  const stlFit = stl(values, { frequency:12, sWindow:11, robust:false });
  assert.equal(stlFit.seasonal.length, 36);
  assert.equal(stlFit.trend.length, 36);
  assert.equal(stlFit.remainder.length, 36);
  assert.equal(stlFit.weights.length, 36);
  assert.equal(stlFit.win.length, 3);
  const missing = values.slice();
  missing[7] = NaN;
  const mstlFit = mstl(missing, { frequency:12, sWindow:11, robust:false });
  assert.ok(Number.isNaN(mstlFit.data[7]));
  assert.ok(Number.isNaN(mstlFit.remainder[7]));
  assert.ok(Number.isFinite(mstlFit.trend[7]));
  assert.throws(() => stl(missing, { frequency:12, sWindow:11 }), /missing values/);
});


test('ndiffs and nsdiffs return bounded differencing recommendations and omit missing values', () => {
  const values = Array.from({ length:48 }, (_, i) => 35 + 0.3 * i + 4 * Math.sin((2 * Math.PI * i) / 12));
  values[8] = NaN;
  const d = ndiffs(values, { test:'kpss', alpha:0.05, type:'level', maxD:2 });
  const D = nsdiffs(values, { frequency:12, test:'seas', maxD:1 });
  assert.ok(Number.isInteger(d) && d >= 0 && d <= 2);
  assert.ok(Number.isInteger(D) && D >= 0 && D <= 1);
  assert.equal(ndiffs(values, { test:'adf', alpha:0.05, type:'trend', maxD:2 }) >= 0, true);
  assert.equal(nsdiffs(values, { frequency:12, test:'ocsb', maxD:1 }) >= 0, true);
});


test('rolling-origin tsCV supports manual ARIMA refitting and forecastFromArima', () => {
  const values = Array.from({ length:30 }, (_, i) => 55 + 0.5 * i + 2 * Math.sin(i * 0.6));
  const initialWindow = 20, horizon = 3, frequency = 12;
  let initialFit = null;
  const errors = tsCV(values, (training, h) => {
    if (training.length < initialWindow) return Array.from({ length:h }, () => NaN);
    const fit = forecastArima(training, { frequency, order:[1,1,0], seasonal:[0,0,0], method:'CSS-ML', includeMean:true, includeDrift:false });
    if (training.length === initialWindow) initialFit = fit;
    return forecastFromArima(fit, { h }).mean;
  }, { h:horizon });
  assert.ok(initialFit);
  assert.equal(errors.length, values.length);
  for (let k = 0; k < horizon; k++) {
    const observed = [], predicted = [];
    errors.forEach((row, origin) => {
      const error = row[k], actual = values[origin + k + 1];
      if (Number.isFinite(error) && Number.isFinite(actual)) { observed.push(actual); predicted.push(actual - error); }
    });
    const score = accuracy({ y:values.slice(0, initialWindow), fitted:initialFit.fitted }, { frequency, test:{ y:observed, forecast:predicted } });
    assert.ok(Number.isFinite(score.test.RMSE));
  }
});


test('rolling-origin tsCV supports bounded automatic ARIMA selection and horizon accuracy', () => {
  const values = Array.from({ length:36 }, (_, i) => 55 + 0.5 * i + 2 * Math.sin(i * 0.6));
  const initialWindow = 24, horizon = 3, frequency = 12;
  let initialFit = null, selectedMethod = '';
  const errors = tsCV(values, (training, h) => {
    if (training.length < initialWindow) return Array.from({ length:h }, () => NaN);
    const fit = autoArima(training, {
      frequency, ic:'aicc', stepwise:true, nmodels:4, approximation:true,
      maxP:1, maxQ:1, maxSeasonalP:0, maxSeasonalQ:0, maxOrder:2,
      maxD:1, maxSeasonalD:0, test:'kpss', seasonalTest:'seas', alpha:0.05,
      stationary:false, allowmean:true, allowdrift:true,
    });
    const forecast = forecastFromArima(fit, { h });
    if (training.length === initialWindow) {
      initialFit = fit;
      selectedMethod = forecast.method;
    }
    return forecast.mean;
  }, { h:horizon });
  assert.ok(initialFit);
  assert.ok(initialFit.trace.length > 0);
  assert.match(selectedMethod, /^ARIMA\(/);
  assert.equal(errors.length, values.length);
  assert.ok(errors.slice(0, initialWindow - 1).every((row) => row.every(Number.isNaN)));
  for (let k = 0; k < horizon; k++) {
    const observed = [], predicted = [];
    errors.forEach((row, origin) => {
      const error = row[k], actual = values[origin + k + 1];
      if (Number.isFinite(error) && Number.isFinite(actual)) { observed.push(actual); predicted.push(actual - error); }
    });
    const score = accuracy({ y:values.slice(0, initialWindow), fitted:initialFit.fitted }, {
      frequency, test:{ y:observed, forecast:predicted },
    });
    assert.ok(observed.length > 0);
    assert.ok(Number.isFinite(score.test.RMSE));
  }
});

test('tsCV converts failed automatic ARIMA origins into missing forecasts', () => {
  const values = Array.from({ length:8 }, (_, i) => 10 + i);
  const errors = tsCV(values, () => { throw new Error('deliberate origin failure'); }, { h:2 });
  assert.equal(errors.length, values.length);
  assert.ok(errors.every((row) => row.every(Number.isNaN)));
});


test('ARIMA diagnostics use fitted ARMA degrees of freedom and preserve the engine metrics', () => {
  const values = Array.from({ length:48 }, (_, i) => 60 + 0.3 * i + 2.5 * Math.sin(i * 0.61));
  const fit = forecastArima(values, { frequency:12, order:[1,1,0], seasonal:[0,0,0], method:'CSS-ML' });
  const df = fit.arma[0] + fit.arma[1] + fit.arma[2] + fit.arma[3];
  const ljungBox = checkresiduals(fit.residuals, { frequency:12, df });
  const inSample = accuracy({ y:fit.series, fitted:fit.fitted }, { frequency:12 });
  const residualAcf = acf(fit.residuals, { lagMax:12, naAction:'pass', ci:0.95 });
  const residualPacf = pacf(fit.residuals, { lagMax:12, naAction:'pass' });
  assert.equal(df, fit.arma[0] + fit.arma[1] + fit.arma[2] + fit.arma[3]);
  assert.ok(Number.isFinite(ljungBox.pValue));
  assert.ok(ljungBox.lag >= df + 3);
  assert.ok(Number.isFinite(inSample.training.RMSE));
  assert.equal(residualAcf.acf.length, 13);
  assert.equal(residualPacf.acf.length, 12);
});


test('seasonal ARIMA residual diagnostics retain usable ACF and PACF values', () => {
  const values = Array.from({ length:48 }, (_, i) => 72 + 0.55 * i + 7 * Math.sin((2 * Math.PI * i) / 12) + 1.8 * Math.cos((2 * Math.PI * i) / 6) + 0.7 * Math.sin(i * 1.71));
  const fit = forecastArima(values, { frequency:12, order:[1,1,0], seasonal:[0,1,1], method:'CSS-ML', includeMean:true, includeDrift:false });
  const lagMax = Math.min(24, fit.residuals.length - 1);
  const residualAcf = acf(fit.residuals, { lagMax, naAction:'pass', ci:0.95 });
  const residualPacf = pacf(fit.residuals, { lagMax, naAction:'pass' });
  assert.ok(fit.residuals.some(Number.isFinite));
  assert.ok(residualAcf.acf.slice(1).some(Number.isFinite));
  assert.ok(residualPacf.acf.some(Number.isFinite));
});


test('baseline forecast methods support rolling-origin accuracy and Diebold-Mariano comparison', () => {
  const values = Array.from({ length:48 }, (_, i) => 72 + 0.55 * i + 7 * Math.sin((2 * Math.PI * i) / 12) + 1.8 * Math.cos((2 * Math.PI * i) / 6) + 0.7 * Math.sin(i * 1.71));
  const frequency=12, horizon=3, initialWindow=30;
  const methods={meanf,rwf,naive,snaive,ses,holt,hw,thetaf,stlf};
  const options=(id,h)=>{
    const value={h,level:[95]};
    if(['snaive','hw','thetaf','stlf'].includes(id))value.frequency=frequency;
    if(id==='ses')value.initial='optimal';
    if(id==='holt')Object.assign(value,{initial:'optimal',damped:false,exponential:false});
    if(id==='hw')Object.assign(value,{initial:'optimal',damped:false,seasonal:'additive'});
    return value;
  };
  const errors={},fits={},forecasts={};
  for(const [id,fn] of Object.entries(methods)){
    let initialFit=null;
    errors[id]=tsCV(values,(training,h)=>{
      if(training.length<initialWindow)return Array.from({length:h},()=>NaN);
      const fit=fn(training,options(id,h));
      if(training.length===initialWindow)initialFit=fit;
      return fit.mean;
    },{h:horizon});
    fits[id]=initialFit;
    forecasts[id]=fn(values,options(id,horizon));
    assert.ok(initialFit, id+' initial fit');
    assert.equal(forecasts[id].mean.length,horizon);
    assert.ok(errors[id].some(row=>row.some(Number.isFinite)));
  }
  for(let k=0;k<horizon;k++){
    const observed=[],predicted=[];
    errors.meanf.forEach((row,origin)=>{
      const actual=values[origin+k+1],error=row[k];
      if(Number.isFinite(actual)&&Number.isFinite(error)){observed.push(actual);predicted.push(actual-error);}
    });
    const score=accuracy({y:values.slice(0,initialWindow),fitted:fits.meanf.fitted},{frequency,test:{y:observed,forecast:predicted}});
    assert.ok(Number.isFinite(score.test.RMSE));
    const e1=errors.meanf.map(row=>row[k]).filter(Number.isFinite);
    const e2=errors.naive.map(row=>row[k]).filter(Number.isFinite);
    const dm=dmTest(e1,e2,{h:k+1,power:2,alternative:'two.sided'});
    assert.ok(Number.isFinite(dm.pValue));
  }
});
