import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileBytes } from '../src/services/fileBytes.js';

test('readFileBytes preserves every byte, including zero and high-bit values', async () => {
  const expected = Uint8Array.from([0, 1, 127, 128, 255]);
  const file = {
    async arrayBuffer() {
      return expected.slice().buffer;
    },
  };

  const actual = await readFileBytes(file);
  assert.ok(actual instanceof Uint8Array);
  assert.deepEqual(actual, expected);
  assert.notEqual(actual.buffer, expected.buffer);
});

test('readFileBytes accepts an empty File-like payload', async () => {
  const actual = await readFileBytes({ async arrayBuffer() { return new ArrayBuffer(0); } });
  assert.ok(actual instanceof Uint8Array);
  assert.equal(actual.byteLength, 0);
});

test('readFileBytes rejects missing or malformed file inputs', async () => {
  await assert.rejects(readFileBytes(null), /File or Blob-like/);
  await assert.rejects(readFileBytes({}), /File or Blob-like/);
  await assert.rejects(readFileBytes({ async arrayBuffer() { return new Uint8Array([1]); } }), /must return an ArrayBuffer/);
});
