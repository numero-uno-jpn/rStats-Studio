// The browser's Back and Forward between the views, and the result that is still there on return (docs/UI_SPECIFICATION.ja.md §83).
import { nextTick, onBeforeUnmount, toRaw, watch } from 'vue';

import { demoOn } from '../autopilot/gate.js';

const MARK = 'rStatsStudio';
const ANALYSES_OF_TYPED_TABLES = ['contingency', 'summary-means'];
const pane = () => document.querySelector('.centre-pane');

/**
 * Every change of `section` becomes an entry of the browser's history. An entry (`history.state`, so it outlives a reload) says
 * what was shown: { section, resultId, scroll, chart, source }. `leftAnalysis`: the entry of the analysis that was left last,
 * for the "Analysis" button.
 */
export function useViewHistory({ analysisHistory, analysisResult, analysisStatus, chartRequest, chartView, contingencySource, dataset, leftAnalysis, navigate, section }) {
  let ready = false;
  let returning = false;
  let stopScrolling = () => {};
  let leftChart = null;
  let shownBefore = null; // the view the user is in, while the app itself goes through others (goQuietly)
  let quiet = false;
  // Of the view that is left: the direct input changes the setting just before the view.
  let source = contingencySource.value;
  watch(contingencySource, (value) => { source = value; }, { flush: 'post' });

  const isAnalysis = (id) => !['data', 'variables', 'chart', 'table-one'].includes(id);
  const shown = (id = section.value) => ({
    section: id,
    // A draft of the direct input is calculated again by itself.
    resultId: analysisResult.value && !analysisResult.value.draft ? analysisResult.value.id : null,
    scroll: { page: window.scrollY, pane: pane()?.scrollTop ?? 0 },
    chart: id === 'chart' && chartView.value ? JSON.parse(JSON.stringify(toRaw(chartView.value))) : null,
    source,
  });
  const write = (entry, how = 'replaceState') => {
    // The views of a demo are no steps for the Back button of the page around it.
    try { window.history[demoOn ? 'replaceState' : how]({ [MARK]: entry }, ''); } catch { /* the views still work, without Back */ }
  };
  function leave(id) {
    const entry = shown(id);
    if (isAnalysis(id)) leftAnalysis.value = entry;
    if (id === 'chart') leftChart = entry.chart;
    return entry;
  }

  // The figures of a result are drawn after it, so the place is there only a moment later.
  function scrollTo({ page = 0, pane: top = 0 } = {}) {
    stopScrolling();
    const until = performance.now() + 2000;
    let frame = 0;
    const events = ['wheel', 'pointerdown', 'keydown', 'touchstart'];
    stopScrolling = () => { cancelAnimationFrame(frame); for (const name of events) window.removeEventListener(name, stopScrolling, true); };
    for (const name of events) window.addEventListener(name, stopScrolling, true);
    const step = () => {
      window.scrollTo(0, page);
      const element = pane();
      if (element) element.scrollTop = top;
      const there = Math.abs(window.scrollY - page) < 2 && Math.abs((element?.scrollTop ?? 0) - top) < 2;
      if (there || performance.now() > until) stopScrolling();
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show(entry) {
    if (ANALYSES_OF_TYPED_TABLES.includes(entry.section) && entry.source) contingencySource.value = entry.source;
    navigate(entry.section);
    if (entry.section === 'chart') chartRequest.value = entry.chart ?? leftChart;
    const record = entry.resultId && analysisHistory.value.find(({ id }) => id === entry.resultId);
    // Not beside other data: the settings are of those now.
    if (record?.section === entry.section && record.result && (!record.datasetId || record.datasetId === dataset.value.id)) {
      analysisResult.value = record;
      analysisStatus.value = 'done';
    }
    void nextTick(() => scrollTo(entry.scroll));
  }

  /** The "Analysis" button: the analysis as it was left. */
  function returnToAnalysis(id) {
    if (section.value === id) return;
    if (leftAnalysis.value?.section === id) show(leftAnalysis.value);
    else navigate(id);
  }

  // At once, while the view that is left is still on the page.
  watch(section, (id, before) => {
    stopScrolling();
    if (quiet) return;
    const from = shownBefore ?? before;
    shownBefore = null;
    if (!ready || returning) return;
    write(leave(from));
    write({ section: id, source: contingencySource.value }, 'pushState');
  }, { flush: 'sync' });
  watch(() => analysisResult.value?.id, () => { if (ready && !shownBefore) write(shown()); });

  function onPopState({ state }) {
    const entry = state?.[MARK];
    if (!ready || !entry) return;
    // As on a phone: Back closes the window that is open, and the view stays.
    const open = [...document.querySelectorAll('dialog[open]')].at(-1);
    if (open) {
      write(shown(), 'pushState');
      open.dispatchEvent(new Event('cancel', { cancelable: true }));
      return;
    }
    // The windows that are not <dialog> elements (settings, import, report) close as with Esc.
    const modal = [...document.querySelectorAll('[role="dialog"][aria-modal="true"]')].at(-1);
    if (modal) {
      write(shown(), 'pushState');
      modal.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      return;
    }
    if (entry.section === section.value) return;
    leave(section.value);
    returning = true;
    try { show(entry); } finally { returning = false; }
  }
  window.addEventListener('popstate', onPopState);
  onBeforeUnmount(() => { stopScrolling(); window.removeEventListener('popstate', onPopState); });

  /** The app goes to another view for a moment and back (the models of an example): no step of the user's. */
  function goQuietly(id) {
    shownBefore ??= section.value;
    quiet = true;
    try { section.value = id; } finally { quiet = false; }
    if (id === shownBefore) shownBefore = null;
  }

  /** Once the state from before a reload is back. */
  function start() {
    ready = true;
    write(shown());
  }
  return { goQuietly, returnToAnalysis, start };
}
