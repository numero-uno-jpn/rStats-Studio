import test from 'node:test';
import assert from 'node:assert/strict';
import { dropIndexFor, dropMarker, edgeScrollSpeed, keyMove, moveItem, moveShown, shiftRects } from '../src/services/sortable.js';

test('moveItem returns a new array with the item at its new place', () => {
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual(moveItem(list, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(moveItem(list, 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(moveItem(list, 1, 1), list);
  assert.deepEqual(list, ['a', 'b', 'c', 'd']);
});

test('dropIndexFor counts the other items whose middle is before the pointer, in a column or a row', () => {
  const rows = [0, 1, 2, 3].map((i) => ({ top: i * 40, bottom: i * 40 + 30, left: 0, right: 100 }));
  assert.equal(dropIndexFor(rows, { x: 50, y: 5 }, 'vertical', 2), 0);
  assert.equal(dropIndexFor(rows, { x: 50, y: 70 }, 'vertical', 0), 1);
  assert.equal(dropIndexFor(rows, { x: 50, y: 500 }, 'vertical', 0), 3);
  assert.equal(dropIndexFor(rows, { x: 50, y: 95 }, 'vertical', 2), 2);
  const row = [0, 1, 2].map((i) => ({ top: 0, bottom: 20, left: i * 30, right: i * 30 + 24 }));
  assert.equal(dropIndexFor(row, { x: 70, y: 10 }, 'horizontal', 0), 1);
  assert.equal(dropIndexFor(row, { x: 80, y: 10 }, 'horizontal', 0), 2);
  assert.equal(dropIndexFor(row, { x: -5, y: 10 }, 'horizontal', 2), 0);
});

test('keyMove: Alt with the arrows of the list direction, Alt+Home and Alt+End; nothing without Alt or past the ends', () => {
  const key = (k, extra = {}) => ({ key: k, altKey: true, ...extra });
  assert.equal(keyMove(key('ArrowUp'), 'vertical', 2, 4), 1);
  assert.equal(keyMove(key('ArrowDown'), 'vertical', 2, 4), 3);
  assert.equal(keyMove(key('ArrowDown'), 'vertical', 3, 4), null);
  assert.equal(keyMove(key('ArrowRight'), 'vertical', 1, 4), null);
  assert.equal(keyMove(key('ArrowRight'), 'horizontal', 1, 4), 2);
  assert.equal(keyMove(key('Home'), 'vertical', 2, 4), 0);
  assert.equal(keyMove(key('End'), 'horizontal', 0, 4), 3);
  assert.equal(keyMove({ key: 'ArrowUp', altKey: false }, 'vertical', 2, 4), null);
  assert.equal(keyMove(key('ArrowUp', { ctrlKey: true }), 'vertical', 2, 4), null);
});

test('dropMarker: the line goes before the item that will follow the dropped one, or after the last', () => {
  assert.deepEqual(dropMarker(0, 2, 4), { index: 3, side: 'before' });
  assert.deepEqual(dropMarker(0, 3, 4), { index: 3, side: 'after' });
  assert.deepEqual(dropMarker(3, 0, 4), { index: 0, side: 'before' });
  assert.equal(dropMarker(1, 1, 4), null);
});

test('edgeScrollSpeed: none in the middle, faster towards an edge, full speed beyond it, and small areas keep a middle', () => {
  assert.equal(edgeScrollSpeed(300, 100, 500), 0);
  assert.ok(edgeScrollSpeed(140, 100, 500) < 0);
  assert.ok(edgeScrollSpeed(110, 100, 500) < edgeScrollSpeed(140, 100, 500));
  assert.equal(edgeScrollSpeed(20, 100, 500), edgeScrollSpeed(100, 100, 500));
  assert.equal(edgeScrollSpeed(490, 100, 500), -edgeScrollSpeed(110, 100, 500));
  assert.equal(edgeScrollSpeed(130, 100, 160), 0);
  assert.equal(edgeScrollSpeed(100, 100, 100), 0);
});

test('shiftRects moves the boxes by what was scrolled, so the drop place follows', () => {
  const rects = [0, 1, 2, 3].map((i) => ({ top: i * 40, bottom: i * 40 + 30, left: 0, right: 100 }));
  assert.equal(dropIndexFor(rects, { x: 50, y: 60 }, 'vertical', 0), 1);
  assert.equal(dropIndexFor(shiftRects(rects, { x: 0, y: -80 }), { x: 50, y: 60 }, 'vertical', 0), 3);
});

test('moveShown keeps the ids that are not shown, in their places', () => {
  assert.deepEqual(moveShown(['a', 'gone', 'b', 'c'], ['a', 'b', 'c'], 2, 0), ['c', 'gone', 'a', 'b']);
  assert.deepEqual(moveShown(['a', 'b'], ['a', 'b'], 0, 1), ['b', 'a']);
});
