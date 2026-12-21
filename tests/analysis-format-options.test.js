import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAnalysisResult } from '../src/analyses/registry.js';

function recordingApi() {
  const calls = [];
  return { calls, formatResult: (value, code, options = {}) => { calls.push({ value, code, options }); return 'out'; } };
}

const optionsOf = (section, result) => {
  const api = recordingApi();
  formatAnalysisResult(section, result, 'en', api);
  return api.calls.map((call) => [call.value, call.options]);
};

test('the exponentiate box reaches format() as "always" or "never", only for the results that take it', () => {
  for (const [exponentiate, expected] of [[true, 'always'], [false, 'never']]) {
    const options = { exponentiate: expected };
    assert.deepEqual(optionsOf('meta', { kind: 'meta', values: 'fit', exponentiate }), [['fit', options]]);
    assert.deepEqual(optionsOf('meta-cumulative', { kind: 'meta-cumulative', values: 'fit', cumulative: 'cum', exponentiate }), [['cum', options]]);
    assert.deepEqual(optionsOf('meta-influence', { kind: 'meta-influence', values: 'fit', influence: 'inf', exponentiate }), [['inf', options]]);
    assert.deepEqual(optionsOf('meta-subgroup', { kind: 'meta-subgroup', values: 'sub', exponentiate }), [['sub', options]]);
    assert.deepEqual(optionsOf('network-meta', { kind: 'network-meta', values: 'net', exponentiate }), [['net', options]]);
    // metareg and metabias have no values on the ratio scale; rStats.js 1.48.0 rejects the option on them.
    assert.deepEqual(optionsOf('meta-regression', { kind: 'meta-regression', values: 'reg', exponentiate }), [['reg', {}]]);
    assert.deepEqual(optionsOf('publication-bias', { kind: 'publication-bias', values: 'bias', trimfill: 'tf', exponentiate }), [['bias', {}], ['tf', options]]);
  }
});

test('results without the box are formatted without exponentiate', () => {
  assert.deepEqual(optionsOf('glm', { kind: 'glm', values: 'summary', fit: 'fit' }), [['summary', {}]]);
  assert.deepEqual(optionsOf('publication-bias', { kind: 'publication-bias', values: 'bias', trimfill: null, exponentiate: true }), [['bias', {}]]);
});
