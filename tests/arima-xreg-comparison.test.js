import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastArima, autoArima, forecastFromArima, tsCV } from '@numero-uno-jpn/rstats/timeseries';

const values=Array.from({length:48},(_,i)=>58+0.38*i+2.2*(4+1.4*Math.sin(2*Math.PI*i/12))-0.72*(18+0.16*i)+3.5*Math.sin(2*Math.PI*i/12)+0.45*Math.cos(i*1.31));
const marketing=Array.from({length:48},(_,i)=>4+1.4*Math.sin(2*Math.PI*i/12)+0.35*Math.cos(i*0.7));
const price=Array.from({length:48},(_,i)=>18+0.16*i+0.65*Math.cos(2*Math.PI*i/6));
const xreg=[marketing,price],xregNames=['Marketing','Price'];
const future=[marketing.slice(42,48),price.slice(42,48)];

test('fixed ARIMA fits external regressors and forecasts with matching future values',()=>{
  const fit=forecastArima(values,{frequency:12,order:[1,0,0],seasonal:[0,0,0],method:'ML',xreg,xregNames});
  assert.ok(fit.coefNames.includes('Marketing'));
  assert.ok(fit.coefNames.includes('Price'));
  const forecast=forecastFromArima(fit,{h:6,level:[95],xreg:future});
  assert.equal(forecast.mean.length,6);
  assert.ok(forecast.lower.every(row=>Number.isFinite(row[0])));
});

test('autoArima accepts external regressors and retains interval output',()=>{
  const fit=autoArima(values,{frequency:12,ic:'aicc',stepwise:true,nmodels:12,approximation:false,
    maxP:1,maxQ:1,maxSeasonalP:0,maxSeasonalQ:0,maxOrder:2,maxD:1,maxSeasonalD:0,
    seasonal:false,allowmean:true,allowdrift:true,xreg,xregNames});
  const forecast=forecastFromArima(fit,{h:6,level:[95],xreg:future});
  assert.ok(fit.coefNames.includes('Marketing'));
  assert.ok(fit.coefNames.includes('Price'));
  assert.equal(forecast.mean.length,6);
  assert.ok(forecast.upper.every(row=>Number.isFinite(row[0])));
});

test('rolling-origin ARIMA CV slices historical regressors and next-horizon observed values',()=>{
  const initial=30,horizon=6;
  const errors=tsCV(values,(training,h)=>{
    if(training.length<initial)return Array.from({length:h},()=>NaN);
    const fit=forecastArima(training,{frequency:12,order:[1,0,0],seasonal:[0,0,0],method:'ML',
      xreg:xreg.map(column=>column.slice(0,training.length)),xregNames});
    const futureXreg=xreg.map(column=>column.slice(training.length,training.length+h));
    return forecastFromArima(fit,{h,level:[95],xreg:futureXreg}).mean;
  },{h:horizon});
  assert.ok(errors.slice(initial-1).some(row=>row.some(Number.isFinite)));
  assert.ok(errors.slice(0,initial-1).every(row=>row.every(Number.isNaN)));
});

test('ARIMA xreg validation rejects mismatched columns and missing values',()=>{
  assert.throws(()=>forecastArima(values,{order:[1,0,0],xreg:[marketing.slice(0,-1)]}));
  assert.throws(()=>forecastArima(values,{order:[1,0,0],xreg,xregNames:['only-one']}));
  const bad=[...marketing];bad[4]=NaN;
  const fit=forecastArima(values,{order:[1,0,0],xreg:[bad]});
  assert.ok(Number.isNaN(fit.xreg[0][4]));
});
