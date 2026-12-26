import test from 'node:test';
import assert from 'node:assert/strict';
import { headerLayout, textWidth } from '../src/services/worksheet-header.js';

test('a short name keeps the mini distribution beside it', () => {
  assert.deepEqual(headerLayout({ title: 'Age', mini: true, values: [21, 35] }), { width: 111, stacked: false });
});

test('a long name goes above the mini distribution, in a narrower column', () => {
  const title = 'flipper_length_mm';
  const { width, stacked } = headerLayout({ title, mini: true, values: [181] });
  assert.equal(stacked, true);
  assert.ok(width >= textWidth(title) && width < textWidth(title) + 88);
  assert.equal(headerLayout({ title: '収縮期血圧 (測定 1 回目)', mini: true }).stacked, true);
});

test('wide values leave room for one line, and no column is wider than 220px', () => {
  assert.equal(headerLayout({ title: 'Hospital names', mini: true, values: ['a value that is as wide as this one is'] }).stacked, false);
  assert.equal(headerLayout({ title: 'a very long name of a column '.repeat(4), mini: true }).width, 220);
});
