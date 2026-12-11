import { getArgumentSchema } from './rstats-argument-schemas.js';
import { getOptionSchema } from './rstats-option-schemas.js';
import { getGeneratedArgumentSchema, getGeneratedOptionSchema } from './rstats-api-signatures.js';

// These names have at least one automated runtime/fixture test. This does not certify
// every option, data shape, or statistical edge case for the function.
const smokeTested = new Set([
  'mean','sum','tTest','aov','kruskalTest','wilcoxTest','corTest','lm',
  'confint','pnorm','integrate','optimize',
]);

export function getApiMethodStatus(name, area) {
  if (smokeTested.has(name)) return 'smokeTested';
  if (getArgumentSchema(name) || getOptionSchema(name)) return 'guided';
  if (area && (getGeneratedArgumentSchema(area, name)?.length || getGeneratedOptionSchema(area, name)?.fields?.length)) return 'guided';
  return 'generic';
}

export const apiStatusDefinitions = Object.freeze({
  smokeTested: 'At least one automated runtime or reference-fixture test exists; this is not full option coverage.',
  guided: 'Method-specific curated or declaration-generated argument/option guidance is available; remaining options stay editable.',
  generic: 'Available through the universal positional-argument and typed-options editors; dedicated guidance is pending.',
});
