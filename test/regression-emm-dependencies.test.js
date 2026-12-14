import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisDependencies } from '../src/services/analysis-dependencies.js';

test('regression EMM tracks selected factors and by-variable columns', () => {
  const options = {
    regressionModelType:'linear',
    outcomeVariable:'y',
    predictorVariable:'x',
    regressionWeights:'w',
    regressionEmmEnabled:true,
    regressionEmmVariables:['group','site'],
    regressionEmmByVariable:'sex',
  };
  const ids = ['y','x','w','group','site','sex'];
  const dataset = { id:'regression-emm-fixture', variables:ids.map((id)=>({id})) };
  const dependencies = createAnalysisDependencies({ section:'regression', options, dataset });
  assert.deepEqual(dependencies.columnIds, ['group','sex','site','w','x','y']);
  assert.equal(dependencies.datasetWide, false);
});

test('regression without EMM retains its existing minimal dependency set', () => {
  const options = { outcomeVariable:'y', predictorVariable:'x', regressionWeights:'w', regressionEmmEnabled:false };
  const dataset = { id:'regression-fixture', variables:['y','x','w','group'].map((id)=>({id})) };
  const dependencies = createAnalysisDependencies({ section:'regression', options, dataset });
  assert.deepEqual(dependencies.columnIds, ['w','x','y']);
});
