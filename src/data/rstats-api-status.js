import { getArgumentSchema } from './rstats-argument-schemas.js';
import { getOptionSchema } from './rstats-option-schemas.js';

// These names have at least one automated runtime/fixture test. This does not certify
// every option, data shape, or statistical edge case for the function.
const smokeTested = new Set([
  'mean','sum','tTest','aov','kruskalTest','wilcoxTest','corTest','lm',
  'confint','pnorm','integrate','optimize',
]);

export function getApiMethodStatus(name) {
  if (smokeTested.has(name)) return 'smokeTested';
  if (getArgumentSchema(name) || getOptionSchema(name)) return 'guided';
  return 'generic';
}

export const apiStatusDefinitions = Object.freeze({
  smokeTested: 'At least one automated runtime or reference-fixture test exists; this is not full option coverage.',
  guided: 'A method-specific argument preset or curated option schema is available; remaining options stay editable.',
  generic: 'Available through the universal positional-argument and typed-options editors; dedicated guidance is pending.',
});
