// The build turns new syntax into that of its target (vite.config.js), but adds no methods: one that a browser of that time does
// not have stops the app where it is used.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const NEWER = /\.(?:findLast|findLastIndex|toSorted|toReversed|toSpliced)\(|\b(?:Object|Map)\.groupBy\(|\bPromise\.withResolvers\(|\bArray\.fromAsync\(/;

test('no built-in method that is newer than the target of the build', () => {
  const files = readdirSync('src', { recursive: true }).filter((path) => /\.(?:js|vue)$/.test(path));
  assert.ok(files.length > 200);
  assert.deepEqual(files.filter((path) => NEWER.test(readFileSync(`src/${path}`, 'utf8'))), []);
});
