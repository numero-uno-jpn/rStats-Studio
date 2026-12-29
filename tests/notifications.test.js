import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmDialog, dismissToast, holdToast, notify, useNotifications } from '../src/composables/useNotifications.js';

const { state } = useNotifications();

test('the same message is not stacked: it counts repeats and is not reshown right after closing', () => {
  const id = notify('Saved', { tone: 'success', timeout: 0 });
  assert.equal(notify('Saved', { tone: 'success', timeout: 0 }), id);
  assert.equal(state.toasts.length, 1);
  assert.equal(state.toasts[0].count, 2);
  notify('Saved', { tone: 'error', timeout: 0 });
  assert.equal(state.toasts.length, 2, 'a different tone is a different message');
  dismissToast(id);
  assert.equal(notify('Saved', { tone: 'success', timeout: 0 }), null, 'suppressed during the cooldown');
  for (const toast of [...state.toasts]) dismissToast(toast.id);
  assert.equal(state.toasts.length, 0);
});

test('confirmDialog resolves with the answer and a new dialog cancels the open one', async () => {
  const first = confirmDialog({ message: 'Delete A?' });
  const second = confirmDialog({ message: 'Delete B?' });
  assert.equal(await first, false);
  assert.equal(state.dialog.message, 'Delete B?');
  state.dialog.resolve(true);
  assert.equal(await second, true);
  assert.equal(state.dialog, null);
});

test('a toast stays while the pointer is on it or the focus is in it, also when it is shown again', (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const id = notify('Kept', { timeout: 100 });
  const shown = () => state.toasts.some((toast) => toast.id === id);
  holdToast(id, 'pointer', true);
  holdToast(id, 'focus', true);
  holdToast(id, 'focus', false);
  context.mock.timers.tick(200);
  assert.ok(shown(), 'the pointer is still on it');
  notify('Kept', { timeout: 100 });
  context.mock.timers.tick(200);
  assert.ok(shown(), 'a repeat does not start the time');
  holdToast(id, 'pointer', false);
  context.mock.timers.tick(200);
  assert.ok(!shown());
});

test('a message that offers something is shown again right after it closed', () => {
  const again = () => notify('Cleared', { timeout: 0, action: { label: 'Undo', handler: () => {} } });
  dismissToast(again());
  const id = again();
  assert.notEqual(id, null);
  dismissToast(id);
});
