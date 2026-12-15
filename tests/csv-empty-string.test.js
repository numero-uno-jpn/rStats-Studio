import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, serializeCsv } from '../src/data/csv.js';

test('CSV export and import preserve an empty text value separately from a missing cell',()=>{
  const dataset={
    variables:[
      {id:'note-id',name:'note',type:'text',role:'nominal'},
      {id:'score-id',name:'score',type:'number',role:'continuous'},
    ],
    rows:[{__rowId:'r1',note:'',score:null},{__rowId:'r2',note:'memo',score:1}],
  };
  const csv=serializeCsv(dataset).join('\n');
  assert.match(csv,/""/);
  const imported=parseCsv(csv);
  assert.equal(imported.rows[0].note,'');
  assert.equal(imported.rows[0].score,null);
  assert.equal(imported.rows[1].note,'memo');
  assert.equal(imported.rows[1].score,1);
});
