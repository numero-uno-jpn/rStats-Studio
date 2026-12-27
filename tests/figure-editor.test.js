import assert from 'node:assert/strict';
import test from 'node:test';
import { FIGURE_EDITOR_WORDS, figureEditorWords } from '../src/i18n/figure-editor.js';
import { createHistory, hexOf, isMeasure } from '../src/services/figure-editor.js';

test('numbers and times of an axis stay as they are; names of groups can be rewritten', () => {
  for (const text of ['20', '−1.5', '1,000', '0.05', '50%', '2k', '1e-5', '1 000']) assert.ok(isMeasure(text, 'linear'), text);
  assert.ok(isMeasure('Jan', 'utc'));
  for (const text of ['Control', 'Group 1', '≥ 65']) assert.ok(!isMeasure(text, 'linear'), text);
  // A code of a group is not a measurement.
  assert.ok(!isMeasure('1', 'point'));
  assert.ok(!isMeasure('1', undefined));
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

test('colours for the colour field, and words in two languages', () => {
  assert.equal(hexOf('rgb(29, 78, 216)'), '#1d4ed8');
  assert.equal(hexOf('rgba(0, 0, 0, 0.5)'), '#000000');
  for (const [key, words] of Object.entries(FIGURE_EDITOR_WORDS)) assert.ok(words.length === 2 && words.every(Boolean), key);
  assert.equal(figureEditorWords('ja').layer('x-axis tick'), '軸の目盛り');
  assert.equal(figureEditorWords('de').layer('dot'), 'Points');
});
