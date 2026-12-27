import assert from 'node:assert/strict';
import test from 'node:test';
import { FIGURE_EDITOR_WORDS, FIGURE_LAYERS, figureEditorWords } from '../src/i18n/figure-editor.js';
import { createHistory, heldAngle, hexOf, isMeasure, isResult, plainAngle } from '../src/services/figure-editor.js';

test('numbers and times of an axis stay as they are; names of groups can be rewritten', () => {
  for (const text of ['20', '−1.5', '1,000', '0.05', '50%', '2k', '1e-5', '1 000']) assert.ok(isMeasure(text, 'linear'), text);
  assert.ok(isMeasure('Jan', 'utc'));
  for (const text of ['Control', 'Group 1', '≥ 65']) assert.ok(!isMeasure(text, 'linear'), text);
  // A code of a group is not a measurement.
  assert.ok(!isMeasure('1', 'point'));
  assert.ok(!isMeasure('1', undefined));
});

test('results written in a figure are told from names', () => {
  for (const text of ['12', '0.85 [0.61, 1.19]', '\u22121.2 (\u22123.4\u20130.9)', '34.5%', '12 (34.5%)', 'n = 12', '(n\u00a0=\u00a043)', 'p < 0.001', '1.2e-5', '+3']) assert.ok(isResult(text), text);
  for (const text of ['Group 1', 'n', 'Week 12', 'Smith 2019', '\u25a0', '*', 'p', 'Phase 3 (n = 12)']) assert.ok(!isResult(text), text);
});

test('angles go from -180 to 180, and stop at level and upright, or every 15 degrees', () => {
  assert.deepEqual([0, 180, -180, 270, -270, 540, 30.04].map(plainAngle), [0, 180, 180, -90, 90, 180, 30]);
  assert.deepEqual([2.4, -87.2, 44.4, 183].map((angle) => heldAngle(angle)), [0, -90, 44, 180]);
  assert.deepEqual([40, -97, 7].map((angle) => heldAngle(angle, true)), [45, -90, 0]);
});

test('undo and redo; a change after undo drops what was undone; the oldest steps go first', () => {
  const history = createHistory('a', { most: 3 });
  assert.ok(!history.canUndo && !history.canRedo);
  history.add('a');
  assert.ok(!history.canUndo);
  history.add('b');
  history.add('c');
  assert.equal(history.undo(), 'b');
  assert.equal(history.redo(), 'c');
  history.undo();
  history.add('d');
  assert.ok(!history.canRedo);
  history.add('e');
  assert.equal(history.undo(), 'd');
  assert.equal(history.undo(), 'b');
  assert.equal(history.undo(), 'b');
});

test('colours for the colour field, and words in every language', () => {
  assert.equal(hexOf('rgb(29, 78, 216)'), '#1d4ed8');
  assert.equal(hexOf('rgba(0, 0, 0, 0.5)'), '#000000');
  for (const [key, words] of [...Object.entries(FIGURE_EDITOR_WORDS), ...Object.entries(FIGURE_LAYERS)]) {
    assert.ok(words.length === 8 && words.every(Boolean), key);
    const places = (text) => (text.match(/\{\w+\}/g) ?? []).join();
    assert.ok(words.every((text) => places(text) === places(words[0])), key);
  }
  assert.equal(figureEditorWords('ja').layer('x-axis tick'), '軸の目盛り');
  assert.equal(figureEditorWords('de').layer('dot'), FIGURE_LAYERS.dot[5]);
  assert.equal(figureEditorWords('xx')('bold'), 'Bold');
});
