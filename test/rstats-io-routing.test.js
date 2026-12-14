import test from 'node:test';
import assert from 'node:assert/strict';
import { readByExtension } from '../src/services/rstats-io.js';

function readerFixture() {
  const calls=[];
  const io={};
  for(const name of ['readCsv','readCsv2','readDelim','readTable','readXlsx','readSas','readXpt','readSav','readPor','readDta']){
    io[name]=(bytes,options)=>{calls.push({name,bytes,options});return {reader:name};};
  }
  return {io,calls};
}

test('delimited formats forward all delimited reader options unchanged',()=>{
  const {io,calls}=readerFixture();
  const bytes=new ArrayBuffer(2);
  const options={delimited:{sep:';',dec:',',encoding:'UTF-8',rowNames:1,skip:2}};
  for(const [extension,reader,format] of [
    ['csv','readCsv','CSV'],['csv2','readCsv2','CSV (decimal comma)'],
    ['tsv','readDelim','TSV'],['txt','readTable','Text table'],
  ]){
    const result=readByExtension(io,bytes,extension,options);
    assert.equal(result.result.reader,reader);
    assert.equal(result.format,format);
    assert.equal(result.kind,'table');
  }
  assert.equal(calls.length,4);
  assert.ok(calls.every((call)=>call.bytes===bytes));
  assert.ok(calls.every((call)=>call.options===options.delimited));
});

test('XLSX and statistical readers forward format-specific options and explicit defaults',()=>{
  const {io,calls}=readerFixture();
  const bytes=new ArrayBuffer(1);
  const xlsx=readByExtension(io,bytes,'xlsx',{xlsx:{sheet:'Data',range:'A1:D10',dates:'number'}});
  assert.equal(xlsx.kind,'xlsx');
  assert.deepEqual(calls.at(-1).options,{dates:'number',sheet:'Data',range:'A1:D10'});

  for(const [extension,reader,kind] of [
    ['sas7bdat','readSas','haven'],['xpt','readXpt','haven'],['dta','readDta','haven'],
  ]){
    const result=readByExtension(io,bytes,extension,{statistical:{dates:'number',skip:3,nMax:100}});
    assert.equal(result.kind,kind);
    assert.equal(calls.at(-1).name,reader);
    assert.deepEqual(calls.at(-1).options,{dates:'number',skip:3,nMax:100});
  }
});

test('SPSS readers load user-missing codes for row-level normalization even when userNa is false',()=>{
  const {io,calls}=readerFixture();
  const bytes=new ArrayBuffer(1);
  for(const extension of ['sav','zsav','por']){
    readByExtension(io,bytes,extension,{statistical:{dates:'number',userNa:false,skip:2}});
    assert.deepEqual(calls.at(-1).options,{dates:'number',userNa:true,skip:2});
  }
});

test('unsupported extensions fail explicitly',()=>{
  const {io}=readerFixture();
  assert.throws(()=>readByExtension(io,new ArrayBuffer(0),'pdf'),/Unsupported file type/);
});
