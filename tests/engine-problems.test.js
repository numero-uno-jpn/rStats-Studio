// The engine's English reasons, said in the language of the screen (src/i18n/engine-problems.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINE_PROBLEMS, engineProblem } from '../src/i18n/engine-problems.js';

test('every reason is written in the eight languages', () => {
  for (const [id, , texts] of ENGINE_PROBLEMS) {
    assert.equal(texts.length, 8, id);
    assert.equal(new Set(texts).size, 8, id);
    for (const text of texts) assert.ok(text.trim() && !/rStats/.test(text), id);
  }
});

test('sentences the engine really gives are taken for what they mean', () => {
  const reason = (message) => ENGINE_PROBLEMS.find(([, , texts]) => texts[0] === engineProblem(message, 'en'))?.[0] ?? '';
  for (const [message, id] of [
    ['grouping factor must have at least 2 levels', 'oneGroup'], ['fewer than 2 complete pairs', 'fewRows'], ['0 (non-NA) cases', 'noRows'],
    ['missing values in object', 'missing'], ['data are essentially constant', 'constant'], ["Welch's test is not defined with two or more constant groups", 'constant'],
    ["non-positive values not allowed for the 'Gamma' family", 'positive'], ['the covariance matrix is singular', 'collinear'], ['PIRLS loop resulted in NaN value', 'noFit'],
    ["object 'weight' not found", 'formula'], ['factor sex has new level x', 'newLevel'], ['not an unreplicated complete block design', 'blocks'],
    ["'nbins' must be a non-negative number", 'number'], ["'gtol' must be finite and positive", 'number'], ['binomial y must be in [0, 1]', 'zeroToOne'],
    ["Must specify the 'weights' argument when method='GENQ'.", 'settings'], ["'x' and 'y' must have the same length", 'lengths'], ["'bmi' must be numeric", 'numeric'],
    ['stop time must be > start time', 'timeOrder'], ['there are no events of any cause', 'noEvents'],
    ["'group' must have exactly two levels", 'twoValues'], ['models were not all fitted to the same response', 'compare'], ['fit must be a result returned by lm', 'otherResult'],
    ["'dose' in 'at' is not a variable of the model", 'notInModel'], ['non-conformable arguments', 'matrix'], ['the exact test needs integer counts', 'counts'],
    ['the exact distribution of the 2 x 2 table has 9 values, more than 2^24', 'tooLarge'], ['cannot compute the confidence interval because all observations are tied', 'tied'],
    ["'arg' should be one of “MR”, “SD”", 'range'], ["'nAGQ' must be 0 or 1 (Laplace)", ''],
    // Nothing is guessed: the general message and the engine's own words.
    ['inconsistent specification of the order', ''],
  ]) assert.equal(reason(message), id, message);
  assert.match(engineProblem('fewer than 2 complete pairs', 'ja'), /行または値の数が足りません/);
});
