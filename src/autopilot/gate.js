// The autopilot (docs/AUTOPILOT.ja.md): the app operated by itself, at the address …/#autopilot only. Nothing in the app
// leads there. A demo (demo.js) is the same app in a frame over the page, and as much apart. This file is read before all others (main.js): with the autopilot on, what the page keeps in the browser goes
// to a place of its own, and nothing is sent, saved, copied or printed. So the works and settings of the user are never touched,
// whatever the autopilot presses. Otherwise it does nothing.

const HASH = '#autopilot';
export const PREFIX = 'autopilot:';
const TAB_KEY = PREFIX + 'tab'; // the place of this tab; without it (a new tab, or after startAfresh) an empty one
const PENDING_KEY = PREFIX + 'pending';
// As in services/sample-datasets.js, which would bring all its texts here (tests/autopilot.test.js compares them).
export const SAMPLE_DATA = 'https://numero-uno-jpn.github.io/rStats.js/datasets/';

export const autopilotOn = globalThis.location?.hash === HASH;
/** The frame in which the app shows a demo (components/DemoPlayer.vue), or null. Not by the address: a link with ?demo= opens the page around the frame (services/demos.js). */
const demoFrame = (() => { try { return globalThis.frameElement?.dataset.demo ? globalThis.frameElement : null; } catch { return null; } })();
export const demoOn = Boolean(demoFrame);
const demoPrefix = (place) => `${PREFIX}demo-${place}:`;
/** What the page tried to do outside itself: { kind, name, text? }. And the errors it met. */
export const outside = [];
export const errors = [];

/** A Storage that sees only the keys with the prefix. */
export function storageApart(storage, prefix) {
  const keys = () => Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((key) => key.startsWith(prefix));
  return {
    getItem: (key) => storage.getItem(prefix + key),
    setItem: (key, value) => storage.setItem(prefix + key, value),
    removeItem: (key) => storage.removeItem(prefix + key),
    clear: () => { for (const key of keys()) storage.removeItem(key); },
    key: (index) => keys()[index]?.slice(prefix.length) ?? null,
    get length() { return keys().length; },
  };
}

/** May this address be asked? Only the files of the app and the sample data; never the server of the licences or the sign-in. */
export function mayAsk(address, origin) {
  const url = new URL(address, origin);
  if (['blob:', 'data:'].includes(url.protocol)) return true;
  if (url.origin === origin) return !url.pathname.startsWith('/__license');
  return url.href.startsWith(SAMPLE_DATA);
}

const keep = (kind, name, text) => { outside.push({ kind, name: String(name), ...(text === undefined ? {} : { text }) }); };

function setApart() {
  const { localStorage: local, sessionStorage: session, indexedDB: databases } = window;
  let prefix;
  if (demoOn) prefix = demoPrefix(demoFrame.dataset.demo);
  else {
    const tab = session.getItem(TAB_KEY) || crypto.randomUUID();
    session.setItem(TAB_KEY, tab);
    prefix = `${PREFIX}${tab}:`;
  }
  Object.defineProperty(window, 'localStorage', { configurable: true, value: storageApart(local, prefix) });
  Object.defineProperty(window, 'sessionStorage', { configurable: true, value: storageApart(session, prefix) });
  const drop = IDBFactory.prototype.deleteDatabase;
  for (const name of ['open', 'deleteDatabase']) {
    const real = IDBFactory.prototype[name];
    IDBFactory.prototype[name] = function apart(database, ...rest) { return real.call(this, prefix + database, ...rest); };
  }
  const Channel = window.BroadcastChannel;
  if (Channel) window.BroadcastChannel = class extends Channel { constructor(name) { super(prefix + name); } };
  const held = navigator.locks;
  if (held) {
    const { request, query } = LockManager.prototype;
    LockManager.prototype.request = function apart(name, ...rest) { return request.call(this, prefix + name, ...rest); };
    LockManager.prototype.query = async function apart() {
      const all = await query.call(this);
      const own = (list) => list.filter(({ name }) => name.startsWith(prefix)).map((lock) => ({ ...lock, name: lock.name.slice(prefix.length) }));
      return { held: own(all.held), pending: own(all.pending) };
    };
    // What closed tabs of the autopilot left behind. Only names with the prefix of the autopilot are looked at.
    void request.call(held, prefix, () => new Promise(() => {}));
    void (async () => {
      const open = (await query.call(held)).held.map(({ name }) => name);
      const left = (name) => name.startsWith(PREFIX) && !name.startsWith(prefix) && !open.some((lock) => name.startsWith(lock));
      for (const key of Object.keys(local)) if (left(key)) local.removeItem(key);
      for (const { name } of await databases.databases?.() ?? []) if (left(name)) drop.call(databases, name);
    })().catch(() => {});
  }
  // Of startAfresh, before the app reads them.
  const { preferences = {} } = JSON.parse((demoOn ? demoFrame.dataset.given : session.getItem(PENDING_KEY)) ?? '{}');
  for (const [key, value] of Object.entries(preferences)) window.localStorage.setItem(key, value);
  return { session };
}

function shutOff() {
  const ask = window.fetch;
  window.fetch = (input, options) => {
    const address = input?.url ?? String(input);
    if (mayAsk(address, location.origin)) return ask.call(window, input, options);
    keep('request', new URL(address, location.origin).origin);
    return Promise.reject(new TypeError('The autopilot sends nothing.'));
  };
  const { open } = XMLHttpRequest.prototype;
  XMLHttpRequest.prototype.open = function checked(method, address, ...rest) {
    if (!mayAsk(address, location.origin)) { keep('request', address); throw new TypeError('The autopilot sends nothing.'); }
    return open.call(this, method, address, ...rest);
  };
  navigator.sendBeacon = (address) => { keep('request', address); return false; };
  window.open = (address) => { keep('window', address ?? ''); return null; };
  window.print = () => keep('print', document.title);
  // A file to save is looked at, not saved.
  const { click } = HTMLAnchorElement.prototype;
  HTMLAnchorElement.prototype.click = function looked() {
    if (!this.hasAttribute('download')) { click.call(this); return; }
    const file = { kind: 'file', name: this.download };
    file.ready = ask.call(window, this.href).then((answer) => answer.blob()).then((blob) => { file.blob = blob; });
    outside.push(file);
  };
  // The clipboard of the person at this computer stays as it is.
  if (window.Clipboard) {
    Clipboard.prototype.writeText = async (text) => keep('copy', 'text/plain', text);
    Clipboard.prototype.write = async (items) => keep('copy', items.flatMap(({ types }) => types).join(', '));
  }
  window.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || new URL(link.href).origin === location.origin && !link.target) return;
    event.preventDefault();
    keep('link', link.href);
  }, true);
}

function listen() {
  const met = (kind, error) => errors.push({ kind, text: String(error?.stack || error?.message || error).slice(0, 2000) });
  window.addEventListener('error', (event) => met('error', event.error ?? event.message));
  window.addEventListener('unhandledrejection', (event) => met('rejection', event.reason));
  for (const kind of ['error', 'warn']) {
    const say = console[kind];
    console[kind] = (...words) => { if (kind === 'error' || /^\[Vue warn\]/.test(words[0])) met(kind, words.find((word) => word instanceof Error) ?? words.join(' ')); say.apply(console, words); };
  }
}

let place = null;
if (demoOn) {
  setApart();
  shutOff();
  // The demo has unsaved work of its own: it must not hold up whoever closes the tab.
  window.addEventListener('beforeunload', (event) => event.stopImmediatePropagation(), true);
} else if (autopilotOn) {
  place = setApart();
  shutOff();
  listen();
} else globalThis.addEventListener?.('hashchange', () => { if (location.hash === HASH) location.reload(); });

/** After a demo, once its frame is gone: nothing of it stays in the browser. */
export async function clearDemo(demo) {
  const prefix = demoPrefix(demo);
  for (const storage of [localStorage, sessionStorage]) storageApart(storage, prefix).clear();
  for (const { name } of await indexedDB.databases?.() ?? []) if (name.startsWith(prefix)) indexedDB.deleteDatabase(name);
}

const KEPT = ['rStatsStudioLocale', 'rStatsStudioTheme'];
/** The app as a new visitor meets it, in the same language and colours; `pending`: what to go on with there. */
export function startAfresh(pending = null, preferences = {}) {
  const kept = Object.fromEntries(KEPT.map((key) => [key, window.localStorage.getItem(key)]).filter(([, value]) => value !== null));
  place.session.removeItem(TAB_KEY);
  if (pending) place.session.setItem(PENDING_KEY, JSON.stringify({ ...pending, preferences: { ...kept, ...preferences } }));
  location.reload();
}
/** The page again with the same place in the browser: what it kept must be there. */
export function reloadWith(pending) {
  try { place.session.setItem(PENDING_KEY, JSON.stringify(pending)); } catch {
    // A large work does not fit beside itself: gone on with, but what came back is not compared (the session says how often).
    const { expected, ...rest } = pending;
    rest.session.notCompared = (rest.session.notCompared ?? 0) + 1;
    place.session.setItem(PENDING_KEY, JSON.stringify(rest));
  }
  location.hash = HASH; // a link within the page may have changed it
  location.reload();
}
/** What was to go on after a reload, once. */
export function takePending() {
  if (!place) return null;
  const text = place.session.getItem(PENDING_KEY);
  place.session.removeItem(PENDING_KEY);
  return text ? JSON.parse(text) : null;
}
