import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProjectSnapshot, serializeProjectSnapshot } from '../src/services/project-file.js';

test('project serialization preserves row-level import provenance and JSON-safe reader metadata',()=>{
  const dataset={
    id:'imported',name:'Imported',revision:4,
    variables:[{
      id:'score-id',name:'score',type:'number',role:'continuous',
      source:{type:'numeric',originalMissingTags:[null,'a'],userMissing:{range:['-Infinity',-900]}},
    }],
    rows:[{
      __rowId:'r1',score:null,__sourceRowName:'case-A',
      __importMeta:{'score-id':{missingTag:'a',userMissing:true,userMissingValue:99}},
    }],
    importMetadata:{
      sourceFile:'fixture.sav',
      options:{statistical:{dates:'iso',userNa:false}},
      rowNames:['case-A'],
      warnings:['1 user-missing value(s) were normalized to missing.'],
    },
  };
  const json=serializeProjectSnapshot(dataset,[],{locale:'en',studioVersion:'test'});
  const project=parseProjectSnapshot(JSON.parse(json));
  assert.equal(project.dataset.rows[0].__sourceRowName,'case-A');
  assert.deepEqual(project.dataset.rows[0].__importMeta,{'score-id':{missingTag:'a',userMissing:true,userMissingValue:99}});
  assert.deepEqual(project.dataset.variables[0].source.userMissing.range,['-Infinity',-900]);
  assert.deepEqual(project.dataset.importMetadata.options,{statistical:{dates:'iso',userNa:false}});
});
