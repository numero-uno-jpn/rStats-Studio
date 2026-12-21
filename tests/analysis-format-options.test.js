import test from 'node:test';
import assert from 'node:assert/strict';
import { formatAnalysisResult } from '../src/analyses/registry.js';

function recordingApi() {
  const calls = [];
  return { calls, formatResult: (value, code, options = {}) => { calls.push({ value, code, options }); return 'out'; } };
}

test('the exponentiate box reaches every format() of a meta-analysis result as "always" or "never"', () => {
  for (const [exponentiate, expected] of [[true, 'always'], [false, 'never']]) {
    const api = recordingApi();
    formatAnalysisResult('meta', { kind: 'meta', values: 'fit', exponentiate }, 'en', api);
    assert.deepEqual(api.calls, [{ value: 'fit', code: 'en', options: { exponentiate: expected } }]);
    const own = recordingApi();
    formatAnalysisResult('publication-bias', { kind: 'publication-bias', values: 'bias', trimfill: 'tf', exponentiate }, 'ja', own);
    assert.deepEqual(own.calls.map((call) => call.options), [{ exponentiate: expected }, { exponentiate: expected }]);
  }
});

test('results without the box are formatted without exponentiate', () => {
  const api = recordingApi();
  formatAnalysisResult('glm', { kind: 'glm', values: 'summary', fit: 'fit' }, 'en', api);
  assert.deepEqual(api.calls, [{ value: 'summary', code: 'en', options: {} }]);
});
