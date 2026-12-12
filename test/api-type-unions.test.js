import test from 'node:test';
import assert from 'node:assert/strict';
import { classifySimpleUnionBranches, findDiscriminator } from '../src/services/api-type-unions.js';

test('finds a shared unique string-literal discriminator across object variants', () => {
  const branches = [
    { name:'linear', fields:[
      { key:'kind', kind:'select', values:['linear'], type:"'linear'" },
      { key:'slope', kind:'number', values:[], type:'number' },
    ] },
    { name:'exponential', fields:[
      { key:'kind', kind:'select', values:['exponential'], type:"'exponential'" },
      { key:'rate', kind:'number', values:[], type:'number' },
    ] },
  ];
  const result = findDiscriminator(branches);
  assert.equal(result.discriminator, 'kind');
  assert.deepEqual(result.variants.map((variant) => variant.value), ['linear','exponential']);
  assert.deepEqual(result.variants[1].fields.map((field) => field.key), ['kind','rate']);
});

test('does not infer a discriminator when values overlap or are not string literals', () => {
  const overlapping = [
    { fields:[{ key:'type', kind:'select', values:['same'] }] },
    { fields:[{ key:'type', kind:'select', values:['same'] }] },
  ];
  const nonLiteral = [
    { fields:[{ key:'type', kind:'string', values:[] }] },
    { fields:[{ key:'type', kind:'string', values:[] }] },
  ];
  assert.equal(findDiscriminator(overlapping), null);
  assert.equal(findDiscriminator(nonLiteral), null);
  assert.equal(findDiscriminator([{ fields:[] }]), null);
});

test('classifies only simple unions with lossless primitive editors', () => {
  assert.equal(classifySimpleUnionBranches(['number']), null);
  assert.equal(classifySimpleUnionBranches(['number','null']), 'nullableNumber');
  assert.equal(classifySimpleUnionBranches(['EffectSize','null']), 'nullableNumberOrString');
  assert.equal(classifySimpleUnionBranches(['string','null']), 'nullableString');
  assert.equal(classifySimpleUnionBranches(['boolean','null']), 'nullableBoolean');
  assert.equal(classifySimpleUnionBranches(['Float64Array','readonly number[]']), 'array');
  assert.equal(classifySimpleUnionBranches(['number','readonly number[]']), 'numberOrArray');
  assert.equal(classifySimpleUnionBranches(['string','readonly string[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['Sample','string']), 'numberArrayOrString');
  assert.equal(classifySimpleUnionBranches(['boolean','number']), 'booleanOrNumber');
  assert.equal(classifySimpleUnionBranches(['boolean','readonly number[]']), 'booleanOrArray');
  assert.equal(classifySimpleUnionBranches(['number','string']), 'numberOrString');
  assert.equal(classifySimpleUnionBranches(['number','QccStdDevMethod']), 'numberOrString');
  assert.equal(classifySimpleUnionBranches(['number','"auto"']), 'numberOrString');
  assert.equal(classifySimpleUnionBranches(['number','false']), 'numberOrBoolean');
  assert.equal(classifySimpleUnionBranches(['string','readonly string[]','null']), 'nullableStringOrArray');
  assert.equal(classifySimpleUnionBranches(['false','null','string']), 'nullableStringOrFalse');
  assert.equal(classifySimpleUnionBranches(['boolean','readonly string[]']), 'booleanOrStringArray');
  assert.equal(classifySimpleUnionBranches(['boolean','readonly boolean[]']), 'booleanOrBooleanArray');
  assert.equal(classifySimpleUnionBranches(['number','"periodic"']), 'numberOrString');
  assert.equal(classifySimpleUnionBranches(['number','"none"','"common"','"individual"']), 'numberOrString');
  assert.equal(classifySimpleUnionBranches(['ContrastMethod','readonly ContrastMethod[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['AovEzEffectSize','readonly AovEzEffectSize[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['RmaCorrectionTo','readonly RmaCorrectionTo[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['RmaMvStruct','readonly RmaMvStruct[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['XlsxColType','readonly XlsxColType[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['"residual"','"contain"','readonly number[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['"mean-plus-minus"','readonly number[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['number','readonly number[]','"Sturges"','"Scott"']), 'numberStringOrArray');
  assert.equal(classifySimpleUnionBranches(['readonly [number, number]','readonly number[]']), 'array');

  assert.equal(classifySimpleUnionBranches(['number','readonly (number | null)[]']), null);
  assert.equal(classifySimpleUnionBranches(['number','readonly number[]','string']), null);
});
