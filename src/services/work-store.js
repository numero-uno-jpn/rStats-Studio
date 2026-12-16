// Works saved in this browser (IndexedDB), several per browser: "Save in this browser" and "Resume"
// in the Notebook pane (composables/useWorkSession.js). Two stores, so that listing the works does not
// read their contents:
//   works    { id, name, savedAt, datasetName, rows, columns, blocks, autosave }  (savedAt: ISO time)
//   projects { id, project }   (project: services/project-file.js createProjectSnapshot)
const DB_NAME = 'rStatsStudio';
const DB_VERSION = 1;

export class WorkStoreError extends Error {
  constructor(code, detail = '') {
    super(detail ? code + ': ' + detail : code);
    this.name = 'WorkStoreError';
    this.code = code; // 'quota' | 'unavailable' | 'missing' | 'failed'
    this.detail = detail;
  }
}

/** A storage error as a WorkStoreError (QuotaExceededError → 'quota'). */
export function toWorkStoreError(error) {
  if (error instanceof WorkStoreError) return error;
  const name = error?.name || '';
  if (name === 'QuotaExceededError' || /quota/i.test(error?.message || '')) return new WorkStoreError('quota', error?.message || name);
  return new WorkStoreError('failed', error?.message || String(error));
}

let dbPromise;
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new WorkStoreError('unavailable')); return; }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('works')) db.createObjectStore('works', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new WorkStoreError('unavailable', request.error?.message || ''));
      request.onblocked = () => reject(new WorkStoreError('unavailable', 'blocked'));
    });
    dbPromise.catch(() => { dbPromise = undefined; });
  }
  return dbPromise;
}

// Runs `body(stores)` in one transaction and resolves with its result when the transaction completes.
async function transaction(names, mode, body) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    let result;
    let tx;
    try {
      tx = db.transaction(names, mode);
    } catch (error) {
      reject(toWorkStoreError(error));
      return;
    }
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(toWorkStoreError(tx.error));
    tx.onabort = () => reject(toWorkStoreError(tx.error || new Error('aborted')));
    const stores = Object.fromEntries(names.map((name) => [name, tx.objectStore(name)]));
    Promise.resolve(body(stores, (value) => { result = value; })).catch((error) => { reject(toWorkStoreError(error)); try { tx.abort(); } catch { /* already finished */ } });
  });
}

const request = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

/** The saved works, newest first (without their contents). */
export async function listWorks() {
  const works = await transaction(['works'], 'readonly', async ({ works: store }, done) => done(await request(store.getAll())));
  return (works || []).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
}

export async function getWorkMeta(id) {
  return transaction(['works'], 'readonly', async ({ works: store }, done) => done(await request(store.get(id)) ?? null));
}

export async function getProject(id) {
  const entry = await transaction(['projects'], 'readonly', async ({ projects }, done) => done(await request(projects.get(id))));
  if (!entry) throw new WorkStoreError('missing', id);
  return entry.project;
}

/** Saves the work's list entry and contents together. */
export async function saveWork(meta, project) {
  await transaction(['works', 'projects'], 'readwrite', ({ works, projects }) => {
    works.put(meta);
    projects.put({ id: meta.id, project });
  });
}

/** Changes fields of a work's list entry (its name, the autosave setting). */
export async function updateWork(id, patch) {
  await transaction(['works'], 'readwrite', async ({ works }) => {
    const meta = await request(works.get(id));
    if (!meta) throw new WorkStoreError('missing', id);
    works.put({ ...meta, ...patch });
  });
}

export async function deleteWork(id) {
  await transaction(['works', 'projects'], 'readwrite', ({ works, projects }) => {
    works.delete(id);
    projects.delete(id);
  });
}

/** "Name (2)", "Name (3)" … : the first name not already used. */
export function uniqueWorkName(name, usedNames) {
  const used = new Set(usedNames);
  const base = String(name || '').replace(/ \(\d+\)$/, '') || 'Work';
  if (!used.has(name)) return name;
  for (let n = 2; ; n += 1) {
    const candidate = `${base} (${n})`;
    if (!used.has(candidate)) return candidate;
  }
}

/**
 * Where a tab's save goes: its own work, unless another tab saved that work after this tab last
 * loaded or saved it — then a new work, so that neither overwrites the other.
 */
export function saveTarget({ workId, knownSavedAt, stored }) {
  if (!workId) return { newWork: true };
  if (!stored) return { newWork: false }; // deleted meanwhile: saved again under the same id
  return { newWork: Boolean(knownSavedAt) && stored.savedAt !== knownSavedAt };
}
