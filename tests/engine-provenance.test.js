import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RSTATS_ENGINE_NAME, RSTATS_ENGINE_VERSION, STUDIO_VERSION } from '../src/services/rstats.js';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('analysis provenance version stays synchronized with the pinned rStats.js dependency', () => {
  assert.equal(RSTATS_ENGINE_NAME, 'rStats.js');
  assert.equal(RSTATS_ENGINE_VERSION, packageJson.dependencies['@numero-uno-jpn/rstats']);
  assert.equal(STUDIO_VERSION, packageJson.version);
});
