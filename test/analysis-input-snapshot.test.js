import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysisInputSnapshot } from '../src/services/analysis-input-snapshot.js';

test('analysis snapshots retain row source metadata only for dependent variables',()=>{
  const dataset={
    id:'source-fixture',name:'Source fixture',revision:3,
    variables:[{id:'score-id',name:'Score',type:'number'},{id:'group-id',name:'Group',type:'text'}],
    rows:[{
      __rowId:'r1',Score:null,Group:'A',__sourceRowName:'case-1',
      __importMeta:{'score-id':{missingTag:'a'},'group-id':{userMissingValue:'UNK'}},
    }],
  };
  const snapshot=createAnalysisInputSnapshot(dataset,{dependencyVersion:2,datasetWide:false,columnIds:['score-id']});
  assert.equal(snapshot.dataset.rows[0].__sourceRowName,'case-1');
  assert.deepEqual(snapshot.dataset.rows[0].__importMeta,{'score-id':{missingTag:'a'}});
  assert.equal('group-id' in snapshot.dataset.rows[0].__importMeta,false);
});
