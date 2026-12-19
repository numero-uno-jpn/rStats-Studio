import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisSeed, isValidAnalysisSeed, MAX_ANALYSIS_SEED } from '../src/services/analysis-seed.js';

test('generated seeds fit the signed 32-bit range accepted by rStats.js', () => {
  assert.equal(createAnalysisSeed(() => 0xffffffff), MAX_ANALYSIS_SEED);
  assert.equal(createAnalysisSeed(() => 0), 0);
  assert.equal(createAnalysisSeed(() => 0x80000000), 0);
});

test('random source contract is validated', () => {
  assert.throws(() => createAnalysisSeed(() => -1), /unsigned 32-bit integer/);
  assert.throws(() => createAnalysisSeed(() => 1.5), /unsigned 32-bit integer/);
  assert.throws(() => createAnalysisSeed(() => 0x100000000), /unsigned 32-bit integer/);
});

test('explicit seeds are validated against the engine range', () => {
  assert.equal(isValidAnalysisSeed(0), true);
  assert.equal(isValidAnalysisSeed(-123), true);
  assert.equal(isValidAnalysisSeed(MAX_ANALYSIS_SEED), true);
  assert.equal(isValidAnalysisSeed(MAX_ANALYSIS_SEED + 1), false);
  assert.equal(isValidAnalysisSeed(1.25), false);
  assert.equal(isValidAnalysisSeed('42'), false);
});
