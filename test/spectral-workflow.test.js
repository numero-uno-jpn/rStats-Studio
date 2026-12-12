import test from 'node:test';
import assert from 'node:assert/strict';
import { specPgram, spectrum, cpgram, kernel } from '@numero-uno-jpn/rstats/timeseries';

const makeSeries = () => Array.from({ length:96 }, (_,i) =>
  10 + 2.2*Math.sin(2*Math.PI*i/12) + 1.1*Math.sin(2*Math.PI*i/6) + 0.35*Math.cos(i*0.91));
const makeSecondSeries = () => Array.from({ length:96 }, (_,i) =>
  8 + 1.7*Math.sin(2*Math.PI*i/12+0.55) + 0.8*Math.sin(2*Math.PI*i/8) + 0.4*Math.cos(i*1.13));

test('specPgram returns density, frequency, and multivariate coherency/phase', () => {
  const result=specPgram([makeSeries(),makeSecondSeries()], {
    frequency:12, spans:[3,3], taper:0.1, pad:0, fast:true, demean:false, detrend:true, naAction:'fail',
  });
  assert.equal(result.spec.length,2);
  assert.equal(result.coh.length,1);
  assert.equal(result.phase.length,1);
  assert.equal(result.freq.length,result.spec[0].length);
  assert.ok(result.spec[0].some(Number.isFinite));
  assert.ok(result.coh[0].some((value)=>Number.isFinite(value)&&value>=0&&value<=1));
  assert.ok(result.phase[0].some(Number.isFinite));
});

test('specPgram accepts explicit kernel smoothing', () => {
  const smoothingKernel=kernel('modified.daniell',{m:[1,1]});
  const result=specPgram(makeSeries(),{frequency:12,kernel:smoothingKernel,taper:0.1});
  assert.equal(result.spec.length,1);
  assert.ok(result.spec[0].some(Number.isFinite));
  assert.ok(Number.isFinite(result.bandwidth));
});

test('spectrum AR estimator returns an AR spectral grid', () => {
  const result=spectrum(makeSeries(),{method:'ar',frequency:12,nFreq:128,order:8,arMethod:'burg'});
  assert.equal(result.freq.length,128);
  assert.equal(result.spec.length,128);
  assert.equal(result.order,8);
  assert.ok(result.spec.some(Number.isFinite));
});

test('cpgram returns cumulative spectral proportions and reference bands', () => {
  const result=cpgram(makeSeries(),{frequency:12,taper:0.1});
  assert.equal(result.cum.length,result.freq.length);
  assert.ok(result.cum.at(-1)>0.9&&result.cum.at(-1)<=1.01);
  assert.ok(Array.isArray(result.band)&&result.band.length>0);
});

test('specPgram missing-value policies are preserved', () => {
  const values=makeSeries();
  const edgeMissing=[NaN,...values.slice(1,-1),NaN];
  const omitted=specPgram(edgeMissing,{frequency:12,naAction:'omit'});
  assert.equal(omitted.origN,values.length-2);
  assert.ok(omitted.nUsed>=omitted.origN);
  const passed=specPgram(edgeMissing,{frequency:12,naAction:'pass'});
  assert.ok(passed.spec[0].some(Number.isNaN));
  const internal=[...values];internal[30]=NaN;
  assert.throws(()=>specPgram(internal,{frequency:12,naAction:'omit'}));
  const contiguous=specPgram(internal,{frequency:12,naAction:'contiguous'});
  assert.ok(contiguous.origN<values.length);
});
