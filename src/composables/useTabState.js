import { withGroupView } from '../services/group-cards.js';
import { nextTick, onBeforeUnmount, ref, toRaw, watch } from 'vue';
import { restoreAnalysisOptions, snapshotAnalysisOptions } from '../services/notebook.js';
import { numbersText, readNumbers, writeNumbers } from '../services/project-file.js';
import { withSharesAsLevels } from '../services/forecast-level.js';
import { settingsRestored } from '../services/settings-restored.js';
import { openTabStore } from '../services/tab-store.js';
import { getWorkMeta } from '../services/work-store.js';

const VIEW_KEY = 'rStatsStudioTabView';
const RESTORING_KEY = 'rStatsStudioTabRestoring';
const HISTORY_CELLS = 500000; // each undo step holds the whole table: with more than this, a reload forgets them

const session = {
  get: (key) => { try { return sessionStorage.getItem(key); } catch { return null; } },
  set: (key, text) => { try { sessionStorage.setItem(key, text); return true; } catch { return false; } },
  drop: (key) => { try { sessionStorage.removeItem(key); } catch { /* not available */ } },
};

/**
 * A reload returns to where the tab was: the open screen, all settings (also of analyses not run yet), the shown result, the
 * data and the Notebook, saved in the browser or not. A new tab starts empty. What is on the screen is small and written at
 * once (sessionStorage); the data and the results a moment after a change (services/tab-store.js).
 */
export function useTabState(ctx) {
  const {
    analysisHistory, analysisOptionRefs, analysisResult, analysisSpecRevision, analysisStatus, applyProject, askedKeys, centrePaneExpanded, centreSettings,
    chartRequest, chartView, dataPaneExpanded, dataset, datasetAudit, datasetHistory, datasetVersions, lastAnalysisSection, leftAnalysis, reportDrafts,
    section, selectedVariableId, workSession,
  } = ctx;
  const { autosave, dirty, edits, savedAt, workId, workName } = workSession;
  // Until the work is back the app has only the sample data: ReturningCover.vue is over them.
  const returning = ref(Boolean(session.get(VIEW_KEY)) || workSession.wasOpen());
  let store = null;
  let ready = false; // nothing is written before the state from before the reload is back
  let changed = false; // the data and results differ from what a new tab shows
  let pending = false;
  let writing = null;
  let failed = false;
  let cost = 0;
  let viewTimer = 0;
  let projectTimer = 0;
  let reloading = false;
  let startOver = false; // Ctrl+Shift+R was the last thing pressed

  function writeView() {
    clearTimeout(viewTimer);
    if (!ready) return;
    const result = analysisResult.value;
    const kept = session.set(VIEW_KEY, JSON.stringify(writeNumbers({
      section: section.value, lastAnalysisSection: lastAnalysisSection.value, leftAnalysis: leftAnalysis.value, selectedVariableId: selectedVariableId.value,
      options: snapshotAnalysisOptions(analysisOptionRefs, toRaw),
      resultId: result && !result.draft ? result.id : null, asked: result ? askedKeys.get(result.id) ?? null : null,
      chart: section.value === 'chart' ? chartView.value : null, lastChart: centreSettings.lastChart(),
      dataPaneExpanded: dataPaneExpanded.value, centrePaneExpanded: centrePaneExpanded.value,
      project: changed, behind: pending || Boolean(writing),
      work: { id: workId.value, name: workName.value, time: savedAt.value, auto: autosave.value, dirty: dirty.value },
    })));
    // Full: a reload starts afresh rather than from an older state.
    if (!kept) session.drop(VIEW_KEY);
  }
  function viewSoon() {
    clearTimeout(viewTimer);
    if (ready) viewTimer = setTimeout(writeView, 200);
  }

  /** The rows as JSON, in parts with a turn for the page between them. */
  async function rowsText(rows) {
    const parts = [];
    for (let from = 0; from < rows.length; from += 2000) {
      if (from) await new Promise((resolve) => { setTimeout(resolve, 0); });
      parts.push(JSON.stringify(rows.slice(from, from + 2000)).slice(1, -1));
    }
    return `[${parts.join()}]`;
  }
  async function projectText() {
    const history = toRaw(datasetHistory.value);
    // Of a step, the larger of its two tables: the data may have been much larger before than they are now.
    const cellsOf = (table) => (table?.rows?.length ?? 0) * (table?.variables?.length ?? 0);
    const cells = [...history.undo, ...history.redo].reduce((sum, { before, after }) => sum + Math.max(cellsOf(before), cellsOf(after)), 0);
    const data = toRaw(dataset.value);
    const rows = toRaw(data.rows);
    const rest = JSON.stringify({
      dataset: { ...data, rows: undefined },
      datasetHistory: cells <= HISTORY_CELLS ? history : { undo: [], redo: [] },
      datasetAudit: toRaw(datasetAudit.value), datasetVersions: toRaw(datasetVersions.value),
    });
    // The rows are put in at the beginning of `dataset`.
    // The results are written once, straight into the text: with many rows they are most of it.
    const notebook = numbersText(toRaw(analysisHistory.value));
    const reports = numbersText(toRaw(reportDrafts.value));
    const items = numbersText(toRaw(centreSettings.reportItems.value));
    const text = await rowsText(rows);
    return rest.replace('{"dataset":{', () => `{"notebook":${notebook},"reports":${reports},"reportItems":${items},"dataset":{"rows":${text},`);
  }
  async function writeProject() {
    clearTimeout(projectTimer);
    if (!ready || !store || writing) return;
    pending = false;
    const start = performance.now();
    try {
      writing = projectText().then((text) => { cost = performance.now() - start; return store.put(text); });
      await writing;
      failed = false;
    } catch (error) {
      failed = true;
      console.warn('The work could not be kept for a reload.', error);
    } finally {
      writing = null;
      if (pending) projectSoon();
    }
  }
  function projectSoon() {
    changed = true;
    pending = true;
    clearTimeout(projectTimer);
    // Large data take longer to write, and are written less often.
    if (ready) projectTimer = setTimeout(writeProject, Math.min(5000, Math.max(400, cost * 10)));
  }

  function applyView(saved) {
    const view = withGroupView(saved);
    const options = withSharesAsLevels(readNumbers(view.options ?? {}));
    restoreAnalysisOptions(analysisOptionRefs, options);
    if (options.directTable) analysisOptionRefs.directTable.value = options.directTable;
    settingsRestored.value += 1;
    if (dataset.value.variables.some(({ id }) => id === view.selectedVariableId)) selectedVariableId.value = view.selectedVariableId;
    lastAnalysisSection.value = view.lastAnalysisSection ?? '';
    leftAnalysis.value = view.leftAnalysis ?? null;
    if (view.chart) chartRequest.value = view.chart;
    if (view.lastChart) centreSettings.keepChart(view.lastChart);
    section.value = view.section || 'data';
    [dataPaneExpanded.value, centrePaneExpanded.value] = [Boolean(view.dataPaneExpanded), Boolean(view.centrePaneExpanded)];
    const record = view.resultId && analysisHistory.value.find(({ id }) => id === view.resultId);
    if (!record) return;
    if (view.asked) askedKeys.set(record.id, view.asked);
    analysisResult.value = record;
    analysisStatus.value = 'done';
  }

  async function restore() {
    let view = null;
    try { view = JSON.parse(session.get(VIEW_KEY)); } catch { /* nothing to return to */ }
    // The last attempt did not come to its end: not tried again, so that no state can keep the app from opening.
    const broken = session.get(RESTORING_KEY);
    session.drop(RESTORING_KEY);
    if (!view || broken || (view.project && !store?.text)) return false;
    // The last change was not written in time, but the saved work has it (useWorkSession.js opens it).
    if (view.behind && view.work?.id && !view.work.dirty) return false;
    session.set(RESTORING_KEY, '1');
    try {
      const project = view.project ? JSON.parse(store.text) : null;
      let work = view.work ?? {};
      // Deleted in another tab meanwhile: no longer saved anywhere.
      if (work.id && !(await getWorkMeta(work.id).catch(() => null))) work = { dirty: true };
      await workSession.openKept(() => {
        if (project) applyProject({ ...project, notebook: readNumbers(project.notebook), reports: readNumbers(project.reports), reportItems: readNumbers(project.reportItems ?? []) }, { check: false });
      }, work);
      changed = Boolean(project);
      applyView(view);
      await nextTick();
      return true;
    } catch (error) {
      console.warn('The state before the reload could not be restored.', error);
      return false;
    } finally {
      session.drop(RESTORING_KEY);
    }
  }

  /** At start. True when the tab is back where it was; else the saved work that was open is read (useWorkSession.js). */
  async function start() {
    try { store = await openTabStore(); } catch (error) { failed = true; console.warn('Nothing can be kept for a reload.', error); }
    let restored = false;
    const longest = setTimeout(() => { returning.value = false; }, 60_000); // a browser that never answers does not keep the app shut
    try {
      await workSession.start(async () => { restored = await restore(); return restored; });
    } finally {
      clearTimeout(longest);
      returning.value = false;
    }
    const { copied } = store ?? {};
    if (store) store.text = null;
    const now = edits.value;
    await nextTick();
    ready = true;
    // Also data nobody has changed: the settings of Table 1 belong to the id of the data, which a new start would draw again.
    // At once: reloaded before it is written, the data would have another id, and the settings would be lost.
    if (edits.value !== now || !changed || copied) {
      changed = true;
      void writeProject();
    }
    writeView();
    return restored;
  }

  watch(edits, projectSoon, { flush: 'post' });
  watch([
    section, lastAnalysisSection, selectedVariableId, analysisSpecRevision, () => analysisResult.value?.id, chartView, dataPaneExpanded,
    centrePaneExpanded, workId, workName, savedAt, autosave, dirty, edits,
  ], viewSoon);

  // Reloading with the keyboard asks nothing when everything is kept; closing the tab and the browser's own button look the
  // same to a page, so there the question about unsaved changes stays.
  function reloadBegins() {
    reloading = true;
    writeView();
    if (pending) void writeProject();
    setTimeout(() => { reloading = false; }, 2000);
  }
  const keptForReload = () => reloading && ready && !failed && !pending && !writing;
  // Ctrl+Shift+R starts over, as a new tab does. The state goes only when the page is really left: the question about unsaved
  // changes can still be answered with "cancel".
  function onKeydown(event) {
    const reloadKey = (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'r';
    startOver = reloadKey && event.shiftKey;
    if (startOver) reloading = false;
    else if (reloadKey || event.key === 'F5') reloadBegins();
  }
  function onPointerdown() { startOver = false; }
  // Still here some time after the question was answered (the first timer waits for the answer): it was "cancel", and leaving
  // later is not starting over.
  function onBeforeUnload() {
    if (startOver) setTimeout(() => setTimeout(() => { startOver = false; }, 5000), 0);
  }
  function onHide() {
    if (startOver) {
      ready = false;
      try { sessionStorage.clear(); } catch { /* not available */ }
      return;
    }
    writeView();
    if (pending) void writeProject();
  }
  window.addEventListener('keydown', onKeydown, true);
  window.addEventListener('pointerdown', onPointerdown, true);
  window.addEventListener('beforeunload', onBeforeUnload);
  window.addEventListener('pagehide', onHide);
  // The development server reloads the page by itself after some changes of the code.
  import.meta.hot?.on('vite:beforeFullReload', reloadBegins);
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown, true);
    window.removeEventListener('pointerdown', onPointerdown, true);
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.removeEventListener('pagehide', onHide);
    clearTimeout(viewTimer);
    clearTimeout(projectTimer);
  });

  return { start, keptForReload, returning };
}
