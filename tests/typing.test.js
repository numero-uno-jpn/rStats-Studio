import assert from 'node:assert/strict';
import { test } from 'node:test';
import { unlessTyping, watchTyping } from '../src/services/typing.js';

test('the text being typed stays until the entry is finished', () => {
  const listeners = {};
  watchTyping({ addEventListener: (type, listener) => { listeners[type] = listener; } });
  const target = { id: 'mu', value: '7', isConnected: true };
  assert.equal(unlessTyping('mu', 3), 3);
  listeners.input({ target });
  assert.equal(unlessTyping('mu', 3), '7');
  assert.equal(unlessTyping('other', 3), 3);
  target.isConnected = false; // its form is gone
  assert.equal(unlessTyping('mu', 3), 3);
  target.isConnected = true;
  listeners.change({ target });
  assert.equal(unlessTyping('mu', 3), 3);
  listeners.input({ target: { id: '', dataset: { cell: '-1:0' }, value: 'Drug', isConnected: true } });
  assert.equal(unlessTyping('-1:0', ''), 'Drug');
  listeners.blur({});
  assert.equal(unlessTyping('-1:0', ''), '');
});
