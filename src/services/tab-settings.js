// Settings remembered in this browser (localStorage) are shared by its tabs. A tab keeps its own from
// the first time it reads them (in sessionStorage, so also after a reload): a change made in another
// tab is where new tabs start, and does not change the settings of this one.
const own = new Map();

const session = () => { try { return globalThis.sessionStorage; } catch { return undefined; } };

export function keepTabSetting(key, value) {
  const text = JSON.stringify(value);
  own.set(key, text);
  try { session()?.setItem(key, text); } catch {
    // Full: a reload then starts from the shared settings, not from an older copy.
    try { session()?.removeItem(key); } catch { /* not available */ }
  }
}

/** This tab's setting; the first time, what `readShared` gives (kept as the tab's own from then on). */
export function tabSetting(key, readShared) {
  try {
    const text = own.get(key) ?? session()?.getItem(key);
    if (text) return JSON.parse(text);
  } catch { /* unreadable: start from the shared settings */ }
  let shared;
  try { shared = readShared(); } catch { /* unreadable: the defaults */ }
  const value = shared ?? {};
  keepTabSetting(key, value);
  return value;
}
