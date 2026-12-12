import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastArima, autoArima, forecastFromArima, tsCV, accuracy, dmTest } from '@numero-uno-jpn/rstats/timeseries';

const values=Array.from({length:60},(_,i)=>
  72+0.55*i+7*Math.sin(2*Math.PI*i/12)+1.8*Math.cos(2*Math.PI*i/6)+0.7*Math.sin(i*1.71));

const autoOptions={frequency:12,ic:'aicc',stepwise:true,nmodels:20,approximation:false,maxP:2,maxQ:2,
  maxSeasonalP:1,maxSeasonalQ:1,maxOrder:4,maxD:1,maxSeasonalD:1,startP:1,startQ:1,
  startSeasonalP:1,startSeasonalQ:1,test:'kpss',seasonalTest:'seas',alpha:0.05,
  stationary:false,seasonal:true,allowmean:true,allowdrift:true};

test('fixed ARIMA fit and forecastFromArima preserve model identity and intervals',()=>{
  const fit=forecastArima(values,{frequency:12,order:[1,0,0],seasonal:[0,0,0],method:'ML',includeMean:true});
  const forecast=forecastFromArima(fit,{h:6,level:[95]});
  assert.equal(fit.arma[0],1);
  assert.equal(fit.arma[5],0);
  assert.equal(forecast.mean.length,6);
  assert.equal(forecast.lower.length,6);
  assert.equal(forecast.upper.length,6);
  assert.ok(forecast.mean.every(Number.isFinite));
  assert.ok(forecast.lower.every(row=>Number.isFinite(row[0])));
  assert.ok(forecast.upper.every(row=>Number.isFinite(row[0])));
});

test('autoArima exposes search controls and returns trace plus forecast intervals',()=>{
  const fit=autoArima(values,autoOptions);
  const forecast=forecastFromArima(fit,{h:6,level:[80,95]});
  assert.ok(fit.trace.length>=4);
  assert.equal(fit.arma[4],12);
  assert.equal(forecast.mean.length,6);
  assert.equal(forecast.lower[0].length,2);
  assert.equal(forecast.upper[0].length,2);
  assert.ok(forecast.mean.every(Number.isFinite));
});

test('fixed and automatic ARIMA preserve rolling-origin errors, accuracy, and DM comparison',()=>{
  const initial=36,horizon=6;
  const fixedErrors=tsCV(values,(training,h)=>{
    if(training.length<initial)return Array.from({length:h},()=>NaN);
    const fit=forecastArima(training,{frequency:12,order:[1,0,0],seasonal:[0,0,0],method:'ML'});
    return forecastFromArima(fit,{h,level:[95]}).mean;
  },{h:horizon});
  const autoErrors=tsCV(values,(training,h)=>{
    if(training.length<initial)return Array.from({length:h},()=>NaN);
    const fit=autoArima(training,{...autoOptions,maxP:1,maxQ:1,maxSeasonalP:0,maxSeasonalQ:0,maxOrder:2});
    return forecastFromArima(fit,{h,level:[95]}).mean;
  },{h:horizon});
  assert.ok(fixedErrors.slice(0,initial-1).every(row=>row.every(Number.isNaN)));
  assert.ok(autoErrors.slice(initial-1).some(row=>row.some(Number.isFinite)));
  const fit=forecastArima(values.slice(0,initial),{frequency:12,order:[1,0,0],seasonal:[0,0,0],method:'ML'});
  const forecast=forecastFromArima(fit,{h:horizon,level:[95]});
  const observed=values.slice(initial,initial+horizon);
  const score=accuracy({y:values.slice(0,initial),fitted:fit.fitted},{frequency:12,test:{y:observed,forecast:forecast.mean}});
  assert.ok(Number.isFinite(score.test.RMSE));
  const baseline=observed.map(()=>values[initial-1]);
  const dm=dmTest(observed.map((v,i)=>v-forecast.mean[i]),observed.map((v,i)=>v-baseline[i]),{h:1,power:2});
  assert.ok(Number.isFinite(dm.pValue));
});

test('forecastArima ignores seasonal orders when the seasonal period is one',()=>{
  const fit=forecastArima(values,{frequency:1,order:[0,0,0],seasonal:[1,0,1]});
  assert.equal(fit.arma[2],0);
  assert.equal(fit.arma[3],0);
  assert.equal(fit.arma[4],1);
});
