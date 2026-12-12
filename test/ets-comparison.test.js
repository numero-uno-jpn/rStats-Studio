import test from 'node:test';
import assert from 'node:assert/strict';
import { ets, forecastEts, tsCV, accuracy, dmTest } from '@numero-uno-jpn/rstats/timeseries';

const values=Array.from({length:60},(_,i)=>{
  const seasonal=1+0.16*Math.sin(2*Math.PI*i/12)+0.05*Math.cos(2*Math.PI*i/6);
  return (82+0.42*i+3.5*Math.sin(i*0.73))*seasonal;
});

test('ETS fit and forecastEts return engine model identity and prediction intervals',()=>{
  const fit=ets(values,{frequency:12,model:'AAA',damped:false,ic:'aicc',nmse:3,optCrit:'lik'});
  const forecast=forecastEts(fit,{h:6,level:[95]});
  assert.equal(fit.method,'ETS(A,A,A)');
  assert.equal(fit.fitted.length,values.length);
  assert.equal(forecast.mean.length,6);
  assert.equal(forecast.lower.length,6);
  assert.equal(forecast.upper.length,6);
  assert.ok(forecast.mean.every(Number.isFinite));
  assert.ok(forecast.lower.every(row=>Number.isFinite(row[0])));
  assert.ok(forecast.upper.every(row=>Number.isFinite(row[0])));
  assert.ok(forecast.mean.every((value,i)=>forecast.lower[i][0]<=value&&value<=forecast.upper[i][0]));
});

test('ETS options include fixed smoothing parameters, Box-Cox, simulation paths, and deterministic seed',()=>{
  const fit=ets(values,{frequency:12,model:'AAA',damped:false,alpha:0.3,beta:0.1,gamma:0.2,lambda:0.5,biasadj:true});
  const a=forecastEts(fit,{h:4,level:[80,95],npaths:200,seed:123,biasadj:true});
  const b=forecastEts(fit,{h:4,level:[80,95],npaths:200,seed:123,biasadj:true});
  assert.equal(a.mean.length,4);
  assert.deepEqual(a.mean,b.mean);
  assert.deepEqual(a.lower,b.lower);
  assert.deepEqual(a.upper,b.upper);
});

test('ETS rolling-origin forecasts preserve horizon errors and intervals',()=>{
  const initial=30,horizon=6;
  const errors=tsCV(values,(training,h)=>{
    if(training.length<initial)return Array.from({length:h},()=>NaN);
    const fit=ets(training,{frequency:12,model:'AAA',damped:false});
    return forecastEts(fit,{h,level:[95]}).mean;
  },{h:horizon});
  assert.ok(errors.slice(0,initial-1).every(row=>row.every(Number.isNaN)));
  assert.ok(errors.slice(initial-1).some(row=>row.some(Number.isFinite)));
  const fit=ets(values.slice(0,initial),{frequency:12,model:'AAA',damped:false});
  const forecast=forecastEts(fit,{h:horizon,level:[95]});
  const score=accuracy({y:values.slice(0,initial),fitted:fit.fitted},{frequency:12,test:{y:values.slice(initial,initial+horizon),forecast:forecast.mean}});
  assert.ok(Number.isFinite(score.test.RMSE));
  const baseline=values.slice(initial,initial+horizon).map(()=>values[initial-1]);
  const dm=dmTest(values.slice(initial,initial+horizon).map((v,i)=>v-forecast.mean[i]),values.slice(initial,initial+horizon).map((v,i)=>v-baseline[i]),{h:1,power:2});
  assert.ok(Number.isFinite(dm.pValue));
});

test('ETS rejects multiplicative components for non-positive data and invalid smoothing values',()=>{
  assert.throws(()=>ets([1,2,0,3,4,5],{model:'MNN'}),/positive/);
  assert.throws(()=>ets(values,{frequency:12,model:'AAA',alpha:1.5}));
});
