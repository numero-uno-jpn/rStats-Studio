import test from 'node:test';
import assert from 'node:assert/strict';
import { inPageTurn } from '../src/services/page-turns.js';

test('work that fails does not hold up the work after it', (context) => {
  const timers = [];
  context.mock.method(globalThis, 'setTimeout', (run) => timers.push(run));
  const done = [];
  inPageTurn(() => { throw new Error('no colours'); });
  inPageTurn(() => done.push('second'));
  assert.throws(() => timers.shift()(), /no colours/);
  assert.equal(timers.length, 1);
  timers.shift()();
  assert.deepEqual(done, ['second']);
});
