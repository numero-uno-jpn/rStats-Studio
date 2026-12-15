import test from 'node:test';
import assert from 'node:assert/strict';
import { croston, tsCV, accuracy, dmTest } from '@numero-uno-jpn/rstats/timeseries';

const intermittent = [
  0,0,6,0,0,0,4,0,0,0,0,9,0,0,5,0,0,0,0,7,0,0,3,0,0,0,0,0,11,0,
  0,0,0,6,0,0,0,0,0,8,0,0,0,0,4,0,0,0,0,7,0,0,0,0,5,0,0,0,0,9,
];

test('Croston, SBA, and SBJ return constant point forecasts with their documented corrections', () => {
  const alpha=0.2,h=6;
  const classic=croston(intermittent,{h,alpha,type:'croston'});
  const sba=croston(intermittent,{h,alpha,type:'sba'});
  const sbj=croston(intermittent,{h,alpha,type:'sbj'});
  assert.equal(classic.mean.length,h);
  assert.ok(classic.mean.every(value=>value===classic.mean[0]));
  assert.ok(sba.mean.every(value=>Math.abs(value-classic.mean[0]*(1-alpha/2))<1e-12));
  assert.ok(sbj.mean.every(value=>Math.abs(value-classic.mean[0]*(1-alpha/(2-alpha)))<1e-12));
  assert.equal(classic.lower,undefined);
  assert.equal(classic.upper,undefined);
  assert.equal(classic.warnings.length,0);
});

test('Croston alpha boundaries and method types are accepted; invalid input is rejected', () => {
  assert.ok(Number.isFinite(croston(intermittent,{alpha:0,type:'croston'}).mean[0]));
  assert.ok(Number.isFinite(croston(intermittent,{alpha:1,type:'sba'}).mean[0]));
  assert.throws(()=>croston(intermittent,{alpha:-0.1}),/alpha/);
  assert.throws(()=>croston(intermittent,{alpha:1.1}),/alpha/);
  assert.throws(()=>croston([0,0,3,0,0],{}),/at least two non-zero/);
  assert.throws(()=>croston([0,0,3,0,NaN,4],{}));
});

test('tsCV isolates Croston origins before two non-zero demands and evaluates valid origins', () => {
  const errors=tsCV(intermittent,(training,h)=>{
    if(training.filter(value=>value>0).length<2)throw new RangeError('not enough demand events');
    return croston(training,{h,alpha:0.1,type:'sba'}).mean;
  },{h:3});
  assert.ok(errors.slice(0,6).every(row=>row.every(Number.isNaN)));
  assert.ok(errors.slice(10).some(row=>row.some(Number.isFinite)));
  const training=intermittent.slice(0,30);
  const forecast=intermittent.slice(30,36).map(()=>croston(training,{h:6,type:'sba'}).mean[0]);
  const score=accuracy({y:training,fitted:croston(training,{h:1}).fitted},{frequency:1,test:{y:intermittent.slice(30,36),forecast}});
  assert.ok(Number.isFinite(score.test.RMSE));
  const comparison=dmTest([1,0,2,1,3,0,1,2],[2,1,1,2,2,1,0,3],{h:1,power:2});
  assert.ok(Number.isFinite(comparison.pValue));
});
