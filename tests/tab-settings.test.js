import test from 'node:test';
import assert from 'node:assert/strict';

// A tab: the module loaded anew (its memory), with a sessionStorage of its own.
let loads = 0;
async function openTab(storage) {
  Object.defineProperty(globalThis, 'sessionStorage', { value: storage, configurable: true, writable: true });
  loads += 1;
  return import(`../src/services/tab-settings.js?tab=${loads}`);
}
function fakeSession({ full = false } = {}) {
  const map = new Map();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem(key, value) { if (this.full) throw new Error('quota'); map.set(key, value); },
    removeItem: (key) => map.delete(key),
    full,
  };
}

test('a tab keeps the settings it first read, also after a reload; a new tab starts from the shared ones', async () => {
  let shared = { title: 'first' };
  const session = fakeSession();
  const tab = await openTab(session);
  assert.deepEqual(tab.tabSetting('k', () => shared), { title: 'first' });
  shared = { title: 'changed in another tab' };
  assert.deepEqual(tab.tabSetting('k', () => shared), { title: 'first' }, 'read only, never changed here');
  tab.keepTabSetting('k', { title: 'own' });
  assert.deepEqual(tab.tabSetting('k', () => shared), { title: 'own' });

  const reloaded = await openTab(session);
  assert.deepEqual(reloaded.tabSetting('k', () => shared), { title: 'own' });
  const other = await openTab(fakeSession());
  assert.deepEqual(other.tabSetting('k', () => shared), shared);
});

test('unreadable settings are the defaults; a full session keeps no older copy', async () => {
  const session = fakeSession();
  const tab = await openTab(session);
  assert.deepEqual(tab.tabSetting('bad', () => JSON.parse('{')), {});
  assert.deepEqual(tab.tabSetting('none', () => undefined), {});
  tab.keepTabSetting('k', { n: 1 });
  session.full = true;
  tab.keepTabSetting('k', { n: 2 });
  assert.equal(session.map.has('k'), false);
  assert.deepEqual(tab.tabSetting('k', () => assert.fail('the tab has its own')), { n: 2 });
});
