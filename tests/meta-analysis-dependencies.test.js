import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisDependencies } from '../src/services/analysis-dependencies.js';

function resolve(options) {
  const ids = Object.values(options).filter((value) => typeof value === 'string' && value.length > 0);
  const dataset = { id:'binary-meta-fixture', variables:[...new Set(ids)].map((id) => ({ id })) };
  return createAnalysisDependencies({ section:'meta', options, dataset });
}

test('continuous meta-analysis dependencies retain effect, SE, and optional study columns', () => {
  const dependencies = resolve({
    metaInputMode:'continuous',
    metaEffectVariable:'yi',
    metaSeVariable:'sei',
    metaStudyVariable:'study',
  });
  assert.deepEqual(dependencies.columnIds, ['sei', 'study', 'yi']);
  assert.equal(dependencies.datasetWide, false);
});

test('binary 2x2 meta-analysis tracks all four count columns and study labels', () => {
  const dependencies = resolve({
    metaInputMode:'binary',
    metaBinaryMethod:'MH',
    metaBinaryMeasure:'OR',
    metaBinaryAiVariable:'ai',
    metaBinaryBiVariable:'bi',
    metaBinaryCiVariable:'ci',
    metaBinaryDiVariable:'di',
    metaStudyVariable:'study',
  });
  assert.deepEqual(dependencies.columnIds, ['ai', 'bi', 'ci', 'di', 'study']);
  assert.equal(dependencies.datasetWide, false);
});

test('binary rate meta-analysis tracks event and person-time columns only', () => {
  const dependencies = resolve({
    metaInputMode:'binary',
    metaBinaryMethod:'MH',
    metaBinaryMeasure:'IRR',
    metaBinaryX1Variable:'x1',
    metaBinaryT1Variable:'t1',
    metaBinaryX2Variable:'x2',
    metaBinaryT2Variable:'t2',
    metaStudyVariable:'study',
  });
  assert.deepEqual(dependencies.columnIds, ['study', 't1', 't2', 'x1', 'x2']);
  assert.equal(dependencies.datasetWide, false);
});

test('binary group-total and Peto workflows track the actual selected columns', () => {
  const groupTotals = resolve({
    metaInputMode:'binary',
    metaBinaryMethod:'MH',
    metaBinaryMeasure:'RR',
    metaBinaryUseGroupSizes:true,
    metaBinaryAiVariable:'ai',
    metaBinaryCiVariable:'ci',
    metaBinaryN1Variable:'n1',
    metaBinaryN2Variable:'n2',
  });
  assert.deepEqual(groupTotals.columnIds, ['ai', 'ci', 'n1', 'n2']);

  const peto = resolve({
    metaInputMode:'binary',
    metaBinaryMethod:'Peto',
    metaBinaryAiVariable:'ai',
    metaBinaryBiVariable:'bi',
    metaBinaryCiVariable:'ci',
    metaBinaryDiVariable:'di',
  });
  assert.deepEqual(peto.columnIds, ['ai', 'bi', 'ci', 'di']);
});
