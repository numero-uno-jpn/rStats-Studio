// The data and the results of a tab, kept for a reload (composables/useTabState.js). They can be too large for
// sessionStorage, so they are in IndexedDB, encrypted with a key that only the tab has (in its sessionStorage): once the tab is
// closed nobody can read what is left. Leftovers go after a week. Nothing leaves the browser.
const DB_NAME = 'rStatsStudioTab';
const TAB_KEY = 'rStatsStudioTab';
const KEPT_DAYS = 7;

const toText = (bytes) => btoa(String.fromCharCode(...bytes));
const toBytes = (text) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0));
const newTab = () => ({ id: crypto.randomUUID(), key: toText(crypto.getRandomValues(new Uint8Array(32))) });
const cipherKey = (key) => crypto.subtle.importKey('raw', toBytes(key), 'AES-GCM', false, ['encrypt', 'decrypt']);

export async function seal(text, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv, data: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cipherKey(key), new TextEncoder().encode(text)) };
}
export async function unseal({ iv, data }, key) {
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await cipherKey(key), data));
}

const settled = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
function openDb() {
  const request = indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore('tabs', { keyPath: 'id' });
  return settled(request);
}
async function inStore(db, mode, body) {
  const transaction = db.transaction('tabs', mode);
  const done = new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
  });
  const result = await body(transaction.objectStore('tabs'));
  await done;
  return result;
}

const lockName = (id) => `${DB_NAME}:${id}`;
/** Holds the lock of a tab as long as the page is open; false when another page has it (a duplicated tab has the same id). */
function hold(id) {
  if (!navigator.locks) return Promise.resolve(true);
  return new Promise((resolve) => {
    navigator.locks.request(lockName(id), { ifAvailable: true }, (lock) => {
      resolve(Boolean(lock));
      return lock ? new Promise(() => {}) : undefined;
    }).catch(() => resolve(false)); // refused: a tab of its own, and the app starts
  });
}
async function dropLeftovers(db, own) {
  const open = new Set((await navigator.locks?.query())?.held.map(({ name }) => name) ?? []);
  const limit = Date.now() - KEPT_DAYS * 86400000;
  await inStore(db, 'readwrite', async (tabs) => {
    for (const { id, savedAt } of await settled(tabs.getAll())) if (id !== own && savedAt < limit && !open.has(lockName(id))) tabs.delete(id);
  });
}

/**
 * The store of this tab: { text, copied, put(text) }. `text`: what was kept before the reload, or null; `copied`: it is that of
 * the tab this one was duplicated from, and has to be put again.
 */
export async function openTabStore() {
  const db = await openDb();
  let tab = null;
  try { tab = JSON.parse(sessionStorage.getItem(TAB_KEY)); } catch { /* a new one */ }
  const before = tab?.id && tab.key ? tab : null;
  let text = null;
  if (before) {
    const entry = await inStore(db, 'readonly', (tabs) => settled(tabs.get(before.id)));
    try { text = entry ? await unseal(entry, before.key) : null; } catch { /* not readable: nothing was kept */ }
  }
  const own = before && await hold(before.id) ? before : newTab();
  if (own !== before) {
    await hold(own.id);
    sessionStorage.setItem(TAB_KEY, JSON.stringify(own));
  }
  void dropLeftovers(db, own.id).catch(() => {});
  return {
    text,
    copied: Boolean(before) && own !== before,
    async put(next) {
      const sealed = await seal(next, own.key);
      await inStore(db, 'readwrite', (tabs) => { tabs.put({ id: own.id, savedAt: Date.now(), ...sealed }); });
    },
  };
}
