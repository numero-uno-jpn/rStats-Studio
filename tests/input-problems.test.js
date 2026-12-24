// What the services find wrong with the input is said in the language of the screen (src/i18n/input-problems.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INPUT_PROBLEMS, inputProblem } from '../src/i18n/input-problems.js';

test('every problem has eight different texts', () => {
  for (const [pattern, texts] of INPUT_PROBLEMS) assert.equal(new Set(texts).size, 8, String(pattern));
  assert.equal(inputProblem('Something else', 'ja'), 'Something else');
});

// Not caused by what is chosen: a missing function of the engine, or a value that no field can hold.
const INTERNAL = /not available\.$|are unavailable|valid dataset is required|cannot be set|^Unknown|^Choose (Pearson|Dunn|a valid)|^The alternative hypothesis|must be (a boolean|automatic|true)|same number of rows|^The null |supported multivariate/;
test('no message of the services about the input is left in English', () => {
  const left = [];
  for (const file of ['multivariate-analysis', 'ttest-analysis', 'nonparametric-analysis', 'correlation-analysis']) {
    const source = readFileSync(new URL(`../src/services/${file}.js`, import.meta.url), 'utf8');
    for (const [, message] of source.matchAll(/throw new \w*Error\('([^']+)'/g)) if (!INTERNAL.test(message) && inputProblem(message, 'ja') === message) left.push(message);
  }
  assert.deepEqual(left, []);
});
