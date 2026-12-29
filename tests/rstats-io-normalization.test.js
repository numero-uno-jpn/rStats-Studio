import test from 'node:test';
import assert from 'node:assert/strict';
import { buildImportedRows, effectiveImportOptions, makeVariables, normalizeCell } from '../src/services/rstats-io.js';

function havenFixture() {
  return {
    variables:[
      {
        name:'score',label:'Study score',type:'numeric',format:'F8.2',
        valueLabels:[{value:1,label:'Low'},{value:2,label:'High'}],
        missingTags:[null,'a',null,null],
        userMissing:{values:[99],range:[-Infinity,-900]},
      },
      { name:'visit_date',label:'Visit date',type:'date',format:'DATE10' },
    ],
    data:{score:[1,null,99,NaN],visit_date:['2026-01-01','2026-01-02','2026-01-03','2026-01-04']},
    rowNames:['case-A','case-B','case-C','case-D'],
    nrow:4,encoding:'utf-8',warnings:[],levels:{score:['1','2']},
  };
}

test('Haven temporal variables retain temporal semantics and source metadata',()=>{
  const parsed=havenFixture();
  const variables=makeVariables(parsed,'haven',{statistical:{dates:'iso'}});
  const date=variables.find((v)=>v.name==='visit_date');
  const score=variables.find((v)=>v.name==='score');
  assert.equal(date.type,'text');
  assert.equal(date.role,'ordinal');
  assert.equal(date.source.type,'date');
  assert.equal(score.role,'nominal');
  assert.deepEqual(score.source.valueLabels,parsed.variables[0].valueLabels);
  assert.deepEqual(score.source.originalMissingTags,[null,'a',null,null]);
  assert.equal('missingTags' in score.source,false);
  assert.deepEqual(score.source.userMissing.range,['-Infinity',-900]);
});

test('Haven missing tags, user-missing codes, row names, and non-finite values remain row-aligned',()=>{
  const parsed=havenFixture();
  const variables=makeVariables(parsed,'haven',{statistical:{dates:'iso'}});
  const score=variables.find((v)=>v.name==='score');
  const imported=buildImportedRows(parsed,variables,'haven',{statistical:{userNa:false}});
  assert.equal(imported.rows[0].__sourceRowName,'case-A');
  assert.equal(imported.rows[1].__sourceRowName,'case-B');
  assert.equal(imported.rows[1].score,null);
  assert.equal(imported.rows[1].__importMeta[score.id].missingTag,'a');
  assert.equal(imported.rows[2].score,null);
  assert.equal(imported.rows[2].__importMeta[score.id].userMissingValue,99);
  assert.equal(imported.rows[3].score,null);
  assert.equal(imported.rows[3].__importMeta[score.id].nonFiniteValue,'NaN');
  assert.ok(imported.warnings.some((warning)=>/non-finite numeric/.test(warning)));
  assert.ok(imported.warnings.some((warning)=>/user-missing/.test(warning)));
});

test('SPSS user-missing values can be retained or normalized to missing without losing their source code',()=>{
  const parsed={
    variables:[{name:'response',label:'Response',type:'numeric',valueLabels:[],userMissing:{values:[9]}}],
    data:{response:[1,9,2]},nrow:3,rowNames:null,levels:{},warnings:[],
  };
  const variables=makeVariables(parsed,'haven',{statistical:{dates:'iso'}});
  const variable=variables[0];
  const normalized=buildImportedRows(parsed,variables,'haven',{statistical:{userNa:false}});
  assert.equal(normalized.rows[1].response,null);
  assert.equal(normalized.rows[1].__importMeta[variable.id].userMissingValue,9);
  const retained=buildImportedRows(parsed,variables,'haven',{statistical:{userNa:true}});
  assert.equal(retained.rows[1].response,9);
  assert.equal(retained.rows[1].__importMeta[variable.id].userMissing,true);
});

test('numeric date mode keeps temporal values numeric; non-finite numeric cells normalize to missing',()=>{
  const parsed={
    variables:[{name:'date_num',type:'date',label:'Date'}],
    data:{date_num:[20000,20001]},nrow:2,warnings:[],levels:{},rowNames:null,
  };
  const variables=makeVariables(parsed,'haven',{statistical:{dates:'number'}});
  assert.equal(variables[0].type,'integer');
  assert.equal(variables[0].role,'continuous');
  assert.equal(normalizeCell(NaN,variables[0]),null);
  assert.equal(normalizeCell(Infinity,variables[0]),null);
  assert.equal(normalizeCell('',{type:'text'}),'');
  assert.equal(normalizeCell('',{type:'number'}),null);
});


test('effective reader defaults are recorded explicitly for reproducible imports',()=>{
  assert.deepEqual(effectiveImportOptions('sav',{}),{statistical:{dates:'iso',userNa:false}});
  assert.deepEqual(effectiveImportOptions('por',{statistical:{dates:'number',userNa:true}}),{statistical:{dates:'number',userNa:true}});
  assert.deepEqual(effectiveImportOptions('xlsx',{xlsx:{sheet:'Data'}}),{xlsx:{dates:'iso',sheet:'Data'}});
  assert.deepEqual(effectiveImportOptions('csv',{delimited:{sep:';'}}),{delimited:{sep:';'}});
});

test('SPSS user-missing values kept in the data become missing definitions; delimited factor levels become the category order',()=>{
  const kept=makeVariables(havenFixture(),'haven',{statistical:{dates:'iso',userNa:true}});
  const score=kept.find((v)=>v.name==='score');
  assert.deepEqual(score.missingCodes,['99']);
  assert.deepEqual(score.missingRange,{low:-Number.MAX_VALUE,high:-900});
  const normalized=makeVariables(havenFixture(),'haven',{statistical:{dates:'iso'}});
  assert.equal('missingCodes' in normalized.find((v)=>v.name==='score'),false);

  const delimited={columns:[{name:'dose',type:'factor'},{name:'value',type:'numeric'}],data:{dose:['high','low'],value:[1,2]},levels:{dose:['low','mid','high']}};
  const variables=makeVariables(delimited,'table');
  assert.deepEqual(variables.find((v)=>v.name==='dose').levels,['low','mid','high']);
  assert.equal('levels' in variables.find((v)=>v.name==='value'),false);
});

test('a column called __proto__ keeps its values, under another name', async () => {
  const { readDataFile } = await import('../src/services/rstats-io.js');
  const { freeName } = await import('../src/services/transforms/reshape.js');
  for (const [name, text] of [['a.csv', '__proto__,b\n1,2\n3,4\n'], ['a.json', '[{"__proto__":1,"b":2},{"__proto__":3,"b":4}]']]) {
    const { variables, rows } = await readDataFile(new File([text], name), {}, { locale: 'en' });
    assert.deepEqual(variables.map((variable) => variable.name), ['source___proto__', 'b'], name);
    assert.deepEqual(rows.map((row) => [row.source___proto__, row.b]), [[1, 2], [3, 4]], name);
  }
  // The names under which a row keeps its own name and what the file said of its cells.
  const { variables, rows } = await readDataFile(new File(['__importMeta,__sourceRowName\n1,x\n2,y\n'], 'a.csv'), {}, { locale: 'en' });
  assert.deepEqual(rows.map((row) => variables.map(({ name }) => row[name])), [[1, 'x'], [2, 'y']]);
  assert.deepEqual(variables.map(({ name }) => name), ['source___importMeta', 'source___sourceRowName']);
  assert.equal(freeName('__proto__', new Set()), '__proto___2');
});
