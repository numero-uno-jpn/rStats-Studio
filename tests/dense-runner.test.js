import test from 'node:test';
import assert from 'node:assert/strict';
import { createDenseRunner } from '../src/services/dense-runner.js';

// Workers that answer when told to.
function workers() {
  const made = [];
  const start = () => {
    const worker = { sent: [], ended: false, postMessage(message) { worker.sent.push(message); }, terminate() { worker.ended = true; } };
    worker.answer = (data = {}) => worker.onmessage({ data: { id: worker.sent.at(-1).id, url: `url-${worker.sent.at(-1).job}`, ...data } });
    made.push(worker);
    return worker;
  };
  return { made, start };
}

test('images are painted one after another by one worker', async () => {
  const { made, start } = workers();
  const paint = createDenseRunner({ start, here: () => assert.fail('in the page') });
  const both = [paint('a'), paint('b')];
  assert.deepEqual(made[0].sent.map(({ job }) => job), ['a']);
  made[0].answer();
  assert.deepEqual(made[0].sent.map(({ job }) => job), ['a', 'b']);
  made[0].answer();
  assert.deepEqual(await Promise.all(both), ['url-a', 'url-b']);
  assert.equal(made.length, 1);
});

test('a drawing nobody wants any more is stopped, and those that wait for nothing are not started', async () => {
  const { made, start } = workers();
  const paint = createDenseRunner({ start });
  let current = 1;
  const first = paint('old', () => current === 1);
  const second = paint('old too', () => current === 1);
  current = 2;
  const latest = paint('new', () => current === 2);
  assert.deepEqual([await first, await second], [null, null]);
  assert.equal(made[0].ended, true);
  assert.deepEqual(made[1].sent.map(({ job }) => job), ['new']);
  made[1].answer();
  assert.equal(await latest, 'url-new');
});

test('without a worker, or when it fails, the page paints', async () => {
  const here = (job) => `here-${job}`;
  const without = createDenseRunner({ start: () => { throw new Error('no Worker'); }, here });
  assert.deepEqual(await Promise.all([without('a'), without('b')]), ['here-a', 'here-b']);
  for (const fail of [(worker) => worker.answer({ failed: true }), (worker) => worker.onerror({})]) {
    const { made, start } = workers();
    const paint = createDenseRunner({ start, here });
    const both = [paint('a'), paint('b')];
    fail(made[0]);
    assert.deepEqual(await Promise.all(both), ['here-a', 'here-b']);
    assert.deepEqual([made.length, made[0].ended], [1, true]);
  }
  const broken = createDenseRunner({ start: () => { throw new Error('no Worker'); }, here: () => { throw new Error('too large'); } });
  await assert.rejects(broken('a'), /too large/);
});
