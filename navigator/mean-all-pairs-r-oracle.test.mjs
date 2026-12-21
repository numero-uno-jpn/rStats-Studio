import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gamesHowellTest, tukeyTest } from "@numero-uno-jpn/rstats/tests";
import { executeGamesHowell, executeTukey } from "./method-execution.js";

const fixture=JSON.parse(readFileSync(new URL("./fixtures/mean-all-pairs-r462.json",import.meta.url),"utf8"));

function assertMatrixClose(actual,expected,tolerance,label){
 assert.equal(actual.length,expected.length,label+" row count");
 for(let row=0;row<expected.length;row++){
  assert.equal(actual[row].length,expected[row].length,label+" column count at row "+row);
  for(let column=0;column<expected[row].length;column++){
   const target=expected[row][column];
   if(target==="NA"){
    assert.ok(Number.isNaN(actual[row][column]),label+" expected NA at "+row+","+column);
    continue;
   }
   const value=Number(target);
   assert.ok(Number.isFinite(actual[row][column]),label+" must be finite at "+row+","+column);
   assert.ok(Math.abs(actual[row][column]-value)<=tolerance,label+" mismatch at "+row+","+column+": "+actual[row][column]+" vs "+value);
  }
 }
}

for(const oracleCase of fixture.cases){
 test(oracleCase.id,()=>{
  const data={outcome:oracleCase.args.x,group:oracleCase.args.g};
  const groupLevels=[...new Set(oracleCase.args.g)].sort();
  const result=oracleCase.methodId==="tukey-hsd-all-pairs"
   ?executeTukey(data,"outcome","group",groupLevels,"no-missing-values","continuous",true,true,"all-pairs","yes",tukeyTest)
   :executeGamesHowell(data,"outcome","group",groupLevels,"no-missing-values","continuous",true,false,"all-pairs","yes",gamesHowellTest);
  assert.equal(result.methodId,oracleCase.methodId);
  assert.equal(result.result.method,oracleCase.expected.method);
  assert.equal(result.result.pAdjustMethod,oracleCase.expected.pAdjustMethod);
  assert.deepEqual(result.result.rowNames,oracleCase.expected.rowNames);
  assert.deepEqual(result.result.colNames,oracleCase.expected.colNames);
  assert.deepEqual(result.result.warnings,oracleCase.expected.warnings);
  assertMatrixClose(result.result.statistic,oracleCase.expected.statistic,1e-10,"statistic");
  assertMatrixClose(result.result.pValue,oracleCase.expected.pValue,1e-9,"R p.value");
  if(oracleCase.referencePValue)assertMatrixClose(result.result.pValue,oracleCase.referencePValue,1e-9,"R reference p.value");
  assert.equal(result.comparisons.length,groupLevels.length*(groupLevels.length-1)/2);
  assert.equal(result.pValueInterpretation,"simultaneous-all-pairs");
 });
}
