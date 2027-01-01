import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { workMessages } from '../i18n/app-copy.js';
import { parseProjectSnapshot } from '../services/project-file.js';
import { validateDataset } from '../data/validation.js';
import {
  addWork, deletedWorksChannel, deleteWork, getWork, getWorkMeta, listWorks, saveTabWork, toWorkStoreError, updateWork,
} from '../services/work-store.js';
import { confirmDialog, notify } from './useNotifications.js';

const SESSION_KEY = 'rStatsStudioWorkId';
const LEGACY_PROJECT_KEY = 'rStatsStudioProject';
const LEGACY_NOTEBOOK_KEY = 'rStatsStudioNotebook';
const AUTOSAVE_DELAY_MS = 2000;

const session = {
  get: () => { try { return sessionStorage.getItem(SESSION_KEY); } catch { return null; } },
  set: (id) => { try { if (id) sessionStorage.setItem(SESSION_KEY, id); else sessionStorage.removeItem(SESSION_KEY); } catch { /* reload then starts empty */ } },
};

/** The same id for the same old save: two tabs that move it at once make one work of it. */
async function legacyWorkId(raw) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return 'earlier-' + [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Moves the save of earlier versions (localStorage "Save locally") into the saved works, once, and
 * drops the Notebook's old automatic save (it was not kept together with its data).
 * storage: localStorage (or a stand-in in tests); save(meta, project) stores a work.
 */
export async function migrateLegacySave(storage, save, { name, now = new Date().toISOString(), newId = legacyWorkId } = {}) {
  let raw = null;
  try { raw = storage.getItem(LEGACY_PROJECT_KEY); } catch { return false; }
  try { storage.removeItem(LEGACY_NOTEBOOK_KEY); } catch { /* nothing to drop */ }
  if (!raw) return false;
  const project = parseProjectSnapshot(JSON.parse(raw));
  if (validateDataset(project.dataset).length) return false;
  await save({
    id: await newId(raw), name, savedAt: now, datasetName: project.dataset.name || '', rows: project.dataset.rows.length,
    columns: project.dataset.variables.length, blocks: project.notebook?.length ?? 0, autosave: false,
  }, project);
  storage.removeItem(LEGACY_PROJECT_KEY);
  return true;
}

/**
 * The work open in this tab and its saves in this browser (services/work-store.js): "Save in this
 * browser", autosave (opt-in, per work), "Resume", the unsaved-changes state and the warning when
 * leaving the page. Saves never overwrite another tab's later save: that one is kept and this tab's
 * work is saved as "<name> (2)".
 */
export function useWorkSession(ctx) {
  const { analysisHistory, applyProject, centreEdits, currentProject, dataset, locale, reportDrafts, reportItems, t } = ctx;
  const copy = computed(() => workMessages[locale.value] || workMessages.en);
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

  const workId = ref(null);
  const workName = ref('');
  const savedAt = ref(null); // when this tab last saved or opened the work
  const dirty = ref(false);
  const autosave = ref(false);
  const saving = ref(false);
  const resumeOpen = ref(false);
  const works = ref([]);
  let changes = 0;
  const edits = ref(0); // every change of the data, the Notebook, Table 1 or the reports, also by opening a work (useTabState.js)
  let loading = false;
  let autosaveTimer = 0;
  // Another work is being opened: nothing is saved until it is there, and a save still going on does not bring the work before back.
  let opening = 0;
  let running = Promise.resolve();
  let opened = Promise.resolve(); // settles when the work being opened is there

  function onChange() {
    edits.value += 1;
    if (!loading) { changes += 1; dirty.value = true; }
  }
  watch(dataset, onChange);
  watch([analysisHistory, reportDrafts, reportItems], onChange, { deep: true });
  watch(centreEdits, onChange);

  function setWork({ id = null, name = '', time = null, auto = false } = {}) {
    workId.value = id;
    workName.value = name;
    savedAt.value = time;
    autosave.value = auto;
    session.set(id);
  }

  function errorMessage(error) {
    const failure = toWorkStoreError(error);
    if (failure.code === 'quota') return copy.value.errorQuota;
    if (failure.code === 'unavailable') return copy.value.errorUnavailable;
    return fill(copy.value.errorFailed, { detail: failure.detail || failure.code });
  }

  function saveToBrowser(options) {
    if (saving.value || opening) return Promise.resolve(false);
    const save = saveNow(options);
    running = save;
    return save;
  }
  async function saveNow({ auto = false } = {}) {
    if (validateDataset(dataset.value, { allowEmpty: true }).length) { notify(t('datasetInvalid'), { tone: 'error' }); return false; }
    saving.value = true;
    const changesAtStart = changes;
    const autosaveAtStart = autosave.value;
    try {
      const project = JSON.parse(JSON.stringify(currentProject()));
      const { meta: { id, name, savedAt: time }, copied } = await saveTabWork({
        workId: workId.value,
        knownSavedAt: savedAt.value,
        fields: {
          name: workName.value || dataset.value.name || copy.value.previousSave, savedAt: new Date().toISOString(),
          datasetName: dataset.value.name || '', rows: dataset.value.rows.length,
          columns: dataset.value.variables.length, blocks: analysisHistory.value.length, autosave: autosaveAtStart,
        },
        project,
      });
      setWork({ id, name, time, auto: autosave.value });
      // Chosen during the save: a later save does not write it.
      if (autosave.value !== autosaveAtStart) await setAutosave(autosave.value);
      if (changes === changesAtStart) dirty.value = false;
      if (copied) notify(fill(copy.value.savedAsCopy, { name }), { tone: 'info' });
      else if (!auto) notify(copy.value.saved, { tone: 'success' });
      return true;
    } catch (error) {
      const message = errorMessage(error);
      notify(auto ? fill(copy.value.autosaveFailed, { reason: message }) : message, { tone: 'error' });
      return false;
    } finally {
      saving.value = false;
    }
  }

  // Autosave: a moment after the last change, while the box is ticked.
  function scheduleAutosave() {
    clearTimeout(autosaveTimer);
    if (opening || !autosave.value || !dirty.value) return;
    autosaveTimer = setTimeout(async () => {
      if (saving.value) { scheduleAutosave(); return; }
      await saveToBrowser({ auto: true });
    }, AUTOSAVE_DELAY_MS);
  }
  watch(() => [dirty.value, autosave.value], scheduleAutosave);
  watch([dataset, centreEdits], scheduleAutosave);
  watch([analysisHistory, reportDrafts, reportItems], scheduleAutosave, { deep: true });

  // The autosave choice belongs to the work: stored with it right away when the work is saved.
  async function setAutosave(value) {
    autosave.value = value;
    if (workId.value) { try { await updateWork(workId.value, { autosave: value }); } catch { /* this tab still follows it */ } }
  }

  // `open` replaces the work: the save going on is finished first, and none begins meanwhile.
  function whileOpening(open) {
    const result = openAfterSave(open);
    opened = result.catch(() => {});
    return result;
  }
  async function openAfterSave(open) {
    opening += 1;
    clearTimeout(autosaveTimer);
    try {
      await running;
      return await open();
    } finally {
      opening -= 1;
      scheduleAutosave();
    }
  }
  // Of works and files chosen one after another, the last one counts, whichever is read first.
  let request = 0;
  function loadWork(meta, options) {
    const mine = ++request;
    return whileOpening(() => loadWorkNow(meta, { ...options, isLast: () => mine === request }));
  }
  // The list entry is read again with the contents: another tab may have saved the work since the list was shown.
  async function loadWorkNow({ id }, { quiet = false, isLast }) {
    const { meta, project: saved } = await getWork(id);
    if (!isLast()) return false;
    const project = parseProjectSnapshot(saved);
    loading = true;
    try {
      applyProject(project);
      await nextTick();
    } finally {
      loading = false;
    }
    setWork({ id: meta.id, name: meta.name, time: meta.savedAt, auto: Boolean(meta.autosave) });
    dirty.value = false;
    if (!quiet) notify(fill(copy.value.resumed, { name: meta.name }), { tone: 'success' });
    return true;
  }

  /** Whether the work may be replaced by `name`: asked only when it has changes that are saved nowhere. */
  const mayReplace = async (name) => !dirty.value || confirmDialog({
    title: copy.value.confirmReplaceTitle,
    message: fill(copy.value.confirmReplace, { name }),
    confirmLabel: copy.value.open,
    cancelLabel: t('cancel'),
  });

  async function resumeWork(meta) {
    if (!(await mayReplace(meta.name))) return false;
    try {
      if (!(await loadWork(meta))) return false;
      resumeOpen.value = false;
      return true;
    } catch (error) {
      notify(fill(copy.value.loadFailed, { detail: toWorkStoreError(error).detail || error?.message || '' }), { tone: 'error' });
      return false;
    }
  }

  async function refreshWorks() {
    try {
      works.value = await listWorks();
    } catch (error) {
      works.value = [];
      notify(errorMessage(error), { tone: 'error' });
    }
    return works.value;
  }

  // "Resume…": one saved work (not the open one) opens directly; otherwise the list.
  async function openResume() {
    const list = await refreshWorks();
    if (list.length === 1 && list[0].id !== workId.value) { await resumeWork(list[0]); return; }
    resumeOpen.value = true;
  }

  async function renameSavedWork(meta, name) {
    const trimmed = name.trim();
    if (!trimmed || trimmed === meta.name) return;
    try {
      await updateWork(meta.id, { name: trimmed });
      if (meta.id === workId.value) workName.value = trimmed;
      await refreshWorks();
    } catch (error) {
      notify(errorMessage(error), { tone: 'error' });
    }
  }

  async function deleteSavedWork(meta) {
    const confirmed = await confirmDialog({
      title: copy.value.confirmDeleteTitle,
      message: fill(copy.value.confirmDelete, { name: meta.name }),
      confirmLabel: copy.value.delete,
      cancelLabel: t('cancel'),
      danger: true,
    });
    if (!confirmed) return;
    try {
      await deleteWork(meta.id);
      deletedWorks.tell(meta.id);
      // The open work is no longer saved anywhere in the browser.
      if (meta.id === workId.value) { setWork(); dirty.value = true; }
      await refreshWorks();
    } catch (error) {
      notify(errorMessage(error), { tone: 'error' });
    }
  }

  // Deleted in another tab: the work open here is no longer saved. Autosave stops too, so that the work does not come
  // back by itself. A save or opening going on is finished first; a work saved again since then stays as it is.
  const deletedWorks = deletedWorksChannel(async (id) => {
    await Promise.allSettled([running, opened]);
    if (id !== workId.value) return;
    try { if (await getWorkMeta(id)) return; } catch { /* not readable: not known to be saved */ }
    if (id !== workId.value) return;
    const name = workName.value;
    setWork();
    dirty.value = true;
    notify(fill(copy.value.deletedElsewhere, { name }), { tone: 'info' });
  });

  // A project file: written → the work is saved (in that file).
  function markExported() { dirty.value = false; }
  // A project file opened: a new work, not yet saved in this browser (the file holds it).
  // `read` gives { name, load } or null; the work is replaced only by load(), after the question about unsaved changes.
  const startFromFile = (read) => whileOpening(() => startFromFileNow(read));
  async function startFromFileNow(read) {
    const mine = ++request;
    const file = await read();
    if (!file || mine !== request || !(await mayReplace(file.name))) return false;
    loading = true;
    let loaded = false;
    try {
      loaded = file.load();
      await nextTick();
    } finally {
      loading = false;
    }
    if (loaded) { setWork(); dirty.value = false; }
    return loaded;
  }

  /** Whether this tab had a saved work open: start() reads it when the tab itself cannot be put back. */
  const wasOpen = () => Boolean(session.get());

  /** The state of this tab before a reload: `load` puts it back, `work` is what was known of its save. */
  const openKept = (load, { id = null, name = '', time = null, auto = false, dirty: changed = false } = {}) => whileOpening(async () => {
    loading = true;
    try {
      load();
      await nextTick();
    } finally {
      loading = false;
    }
    setWork({ id, name, time, auto });
    dirty.value = changed;
  });

  function onBeforeUnload(event) {
    if (!dirty.value || ctx.keptForReload?.()) return;
    event.preventDefault();
    event.returnValue = '';
  }
  window.addEventListener('beforeunload', onBeforeUnload);
  // A part of the app could not be loaded: after a new version is published, the files of the open one are gone.
  function onPartMissing() { notify(copy.value.partMissing, { tone: 'error', timeout: 0 }); }
  window.addEventListener('vite:preloadError', onPartMissing);
  onBeforeUnmount(() => { window.removeEventListener('beforeunload', onBeforeUnload); window.removeEventListener('vite:preloadError', onPartMissing); deletedWorks.close(); clearTimeout(autosaveTimer); });

  /**
   * At start: move an earlier version's save, then return to where this tab was (`restoreTab`, useTabState.js) or, without
   * that, reopen its saved work.
   */
  async function start(restoreTab = async () => false) {
    try {
      await migrateLegacySave(localStorage, addWork, { name: copy.value.previousSave });
    } catch { /* the old save stays where it was */ }
    if (await restoreTab()) return;
    const id = session.get();
    if (!id) return;
    try {
      const meta = await getWorkMeta(id);
      if (meta) await loadWork(meta, { quiet: true });
      else session.set(null);
    } catch {
      session.set(null);
    }
  }

  return {
    workId, workName, savedAt, dirty, autosave, saving, resumeOpen, works, edits, openKept, wasOpen,
    saveToBrowser, setAutosave, openResume, resumeWork, renameSavedWork, deleteSavedWork, markExported, startFromFile, start,
  };
}
