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
  assert.equal(classifySimpleUnionBranches(['number','null']), 'nullableNumber');
  assert.equal(classifySimpleUnionBranches(['string','null']), 'nullableString');
  assert.equal(classifySimpleUnionBranches(['boolean','null']), 'nullableBoolean');
  assert.equal(classifySimpleUnionBranches(['number','readonly number[]']), 'numberOrArray');
  assert.equal(classifySimpleUnionBranches(['string','readonly string[]']), 'stringOrArray');
  assert.equal(classifySimpleUnionBranches(['number','string']), null);
  assert.equal(classifySimpleUnionBranches(['boolean','number']), null);
  assert.equal(classifySimpleUnionBranches(['number','readonly (number | null)[]']), null);
});
