import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeWorksheetRows } from '../src/services/worksheet-sync.js';

const variables=[
  {id:'score-id',name:'Score',type:'number'},
  {id:'group-id',name:'Group',type:'text'},
];

test('worksheet reorder preserves row names and per-cell import metadata by stable row ID',()=>{
  const previous=[
    {__rowId:'r1',Score:1,Group:'A',__sourceRowName:'case-1',__importMeta:{'score-id':{nonFiniteValue:'NaN'},'group-id':{missingTag:'a'}}},
    {__rowId:'r2',Score:2,Group:'B',__sourceRowName:'case-2'},
  ];
  const rows=mergeWorksheetRows([['r2',2,'B'],['r1',1,'A']],variables,previous);
  assert.deepEqual(rows.map((row)=>row.__rowId),['r2','r1']);
  assert.equal(rows[1].__sourceRowName,'case-1');
  assert.deepEqual(rows[1].__importMeta,previous[0].__importMeta);
});

test('editing one cell clears only that cell metadata while preserving other row metadata',()=>{
  const previous=[{
    __rowId:'r1',Score:null,Group:'A',__sourceRowName:'case-1',
    __importMeta:{'score-id':{missingTag:'a'},'group-id':{userMissingValue:'UNK'}},
  }];
  const rows=mergeWorksheetRows([['r1',3,'A']],variables,previous);
  assert.equal(rows[0].Score,3);
  assert.equal(rows[0].__sourceRowName,'case-1');
  assert.deepEqual(rows[0].__importMeta,{'group-id':{userMissingValue:'UNK'}});
});

test('new rows do not inherit source metadata and deleted rows disappear',()=>{
  const previous=[{__rowId:'old',Score:1,Group:'A',__sourceRowName:'case-old',__importMeta:{'score-id':{missingTag:'b'}}}];
  const rows=mergeWorksheetRows([['new',4,'C']],variables,previous);
  assert.equal(rows.length,1);
  assert.equal(rows[0].__sourceRowName,undefined);
  assert.equal(rows[0].__importMeta,undefined);
});


test('blank text cells remain empty strings while blank numeric cells become missing',()=>{
  const rows=mergeWorksheetRows([['r1','','']],variables,[{__rowId:'r1',Score:1,Group:'A'}]);
  assert.equal(rows[0].Score,null);
  assert.equal(rows[0].Group,'');
});
