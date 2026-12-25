// The functions of "Sample size and power" (src/data/analysis-areas.js).
import { readFileSync } from 'node:fs';

export function areaGroupsOf() {
  const source = readFileSync(new URL('../../src/data/analysis-areas.js', import.meta.url), 'utf8');
  return new Set([...source.matchAll(/^\s+size[A-Z]\w+: '([^']+)'/gm)].flatMap(([, names]) => names.split(' ')));
}
