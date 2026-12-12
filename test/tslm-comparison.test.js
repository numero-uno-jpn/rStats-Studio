import test from 'node:test';
import assert from 'node:assert/strict';
import { tslm, tsCV, accuracy, dmTest } from '@numero-uno-jpn/rstats/timeseries';

const values=Array.from({length:60},(_,i)=>
  24+0.32*i+3.8*Math.sin(2*Math.PI*i/12)+0.45*Math.cos(i*0.83));

test('TSLM fits trend and seasonal effects and returns engine prediction intervals',()=>{
  const fit=tslm(values,{frequency:12,trend:true,season:true});
  const forecast=fit.forecast(6,[95]);
  assert.equal(fit.fitted.length,values.length);
  assert.equal(fit.coefficients.length,13);
  assert.equal(forecast.mean.length,6);
  assert.equal(forecast.lower.length,6);
  assert.equal(forecast.upper.length,6);
  assert.ok(forecast.mean.every(Number.isFinite));
  assert.ok(forecast.lower.every(row=>Number.isFinite(row[0])));
  assert.ok(forecast.upper.every(row=>Number.isFinite(row[0])));
  assert.ok(forecast.mean.every((value,i)=>forecast.lower[i][0]<=value&&value<=forecast.upper[i][0]));
});

test('TSLM exposes trend-only and seasonal-only specifications and rejects impossible seasonal frequency',()=>{
  const trendOnly=tslm(values,{frequency:1,trend:true,season:false});
  const seasonOnly=tslm(values,{frequency:12,trend:false,season:true});
  assert.equal(trendOnly.coefficients.length,2);
  assert.equal(seasonOnly.coefficients.length,12);
  assert.throws(()=>tslm(values,{frequency:1,season:true}),/Non-seasonal/);
  assert.throws(()=>tslm(values,{frequency:0}),/frequency/);
});

test('TSLM rolling-origin forecasts retain horizon-specific errors and interval output',()=>{
  const initial=36,horizon=6;
  const errors=tsCV(values,(training,h)=>{
    if(training.length<initial)return Array.from({length:h},()=>NaN);
    const fit=tslm(training,{frequency:12,trend:true,season:true});
    return fit.forecast(h,[95]).mean;
  },{h:horizon});
  assert.ok(errors.slice(0,initial-1).every(row=>row.every(Number.isNaN)));
  assert.ok(errors.slice(initial-1).some(row=>row.some(Number.isFinite)));
  const fit=tslm(values.slice(0,initial),{frequency:12,trend:true,season:true});
  const predicted=fit.forecast(horizon,[95]).mean;
  const observed=values.slice(initial,initial+horizon);
  const score=accuracy({y:values.slice(0,initial),fitted:fit.fitted},{frequency:12,test:{y:observed,forecast:predicted}});
  assert.ok(Number.isFinite(score.test.RMSE));
  const baseline=observed.map(()=>values[initial-1]);
  const dm=dmTest(observed.map((v,i)=>v-predicted[i]),observed.map((v,i)=>v-baseline[i]),{h:1,power:2});
  assert.ok(Number.isFinite(dm.pValue));
});
