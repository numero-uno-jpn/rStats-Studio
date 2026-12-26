import test from 'node:test';
import assert from 'node:assert/strict';
import { seal, unseal } from '../src/services/tab-store.js';
import { readNumbers, writeNumbers } from '../src/services/project-file.js';

const key = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));

test('what a tab keeps is read back with its own key only', async () => {
  const own = key();
  const text = JSON.stringify({ name: '体重 (kg)' });
  const sealed = await seal(text, own);
  assert.equal(await unseal(sealed, own), text);
  assert.ok(!new TextDecoder().decode(sealed.data).includes('kg'));
  await assert.rejects(unseal(sealed, key()));
});

test('settings with infinite numbers survive being written as JSON', () => {
  const options = { limit: Infinity, low: -Infinity, list: [1, null, ''] };
  assert.deepEqual(readNumbers(JSON.parse(JSON.stringify(writeNumbers(options)))), options);
});
