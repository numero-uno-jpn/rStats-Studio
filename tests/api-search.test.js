import test from 'node:test';
import assert from 'node:assert/strict';
import { filterApiAreas } from '../src/services/api-search.js';

function matches(query) {
  return filterApiAreas(query).flatMap((area) => area.names.map((name) => area.id + '.' + name));
}

test('API search finds research questions and common method synonyms', () => {
  assert.ok(matches('Kaplan-Meier').includes('tests.survfit'));
  assert.ok(matches('hazard ratio').includes('tests.coxph'));
  assert.ok(matches('logistic regression').includes('tests.glm'));
  assert.ok(matches('principal component analysis').includes('linalg.prcomp'));
  assert.ok(matches('主成分分析').includes('linalg.prcomp'));
});

test('API search indexes parameter and nested option metadata', () => {
  assert.ok(matches('varEqual').includes('tests.tTest'));
  assert.ok(matches('riskTimes').includes('plot.survPlotData'));
  assert.ok(matches('confidence level').length > 0);
});

test('API search returns no methods for an unmatched query and all methods for blank input', () => {
  assert.deepEqual(filterApiAreas('no-such-rstats-method-xyz'), []);
  const all = filterApiAreas('');
  assert.equal(all.reduce((sum, area) => sum + area.names.length, 0), 927);
});
