import { computed, onScopeDispose, toRaw, watch } from 'vue';
import { directExampleTable, directExamples } from '../data/direct-examples.js';
import { directAxes, directNames, directText } from '../i18n/direct-entry.js';
import { TESTS_OF_KIND, contingencyProblem } from '../services/contingency.js';
import { SUMMARY_COLUMNS, activeSize, changeKind, countsOf, emptyTable, familyOf, isOneProportion, isSummaryKind, readsTypedTable, sectionOfKind, tableNames, tableProblem } from '../services/count-table.js';
import { summaryHint } from '../services/summary-table.js';
import { dismissToast, notify } from './useNotifications.js';

const DELAY_MS = 300;

/**
 * The direct input (docs/UI_SPECIFICATION.ja.md §37): the left pane's tab with a table typed by hand, of counts (or events and totals) for the
 * analysis `contingency` or of means, SDs and sizes for `summary-means`. The table and its kind are analysis settings (directTable, contingencySource), so a card keeps
 * them. Every change is calculated after a moment and shown as a draft; only "Keep in the notebook" makes it a card.
 */
export function useDirectEntry(ctx) {
  const { anovaPostHoc, anovaVarEqual, method, ttestAlternative, ttestConfidence, ttestMu, analysisOptionDefaults, analysisError, analysisResult, clearActiveResult, contingencyAlternative, contingencyConfidence, contingencyPrevalence, contingencySource, contingencyTest, directTable, frequencyTestAlternative, frequencyTestConfidence, frequencyTestProportion, interruptForegroundRun, keepDraft, locale, runAnalysis, section, t } = ctx;
  const D = computed(() => directText(locale.value));
  const kind = computed(() => directTable.value.kind);
  const isSummary = computed(() => isSummaryKind(kind.value));
  const active = computed(() => contingencySource.value === 'direct' && section.value === sectionOfKind(kind.value));
  const oneProportion = computed(() => isOneProportion(directTable.value));
  const groupCount = computed(() => directTable.value.cells.length);
  const names = computed(() => tableNames(directTable.value, directNames(locale.value, kind.value)));
  const axes = computed(() => directAxes(locale.value, directTable.value));
  // The size or the total is the last column.
  const peopleIn = ({ kind: of, cells }) => cells.reduce((sum, row) => sum + (row[SUMMARY_COLUMNS[of].length - 1] || 0), 0);
  const size = computed(() => ({ ...activeSize(directTable.value), n: isSummary.value ? peopleIn(directTable.value) : typed.value.n }));
  const typed = computed(() => countsOf(directTable.value, directNames(locale.value, kind.value)));

  // Why nothing is calculated yet, in words ('' when it can be).
  const tableHint = computed(() => {
    if (isSummary.value) return summaryHint(directTable.value, D.value, names.value.rows);
    const problem = tableProblem(directTable.value); return problem ? D.value(`problem.${problem}`) : '';
  });
  const testHint = computed(() => { const problem = tableHint.value || kind.value === 'means' || oneProportion.value ? null : contingencyProblem(contingencyTest.value, typed.value); return problem ? t(problem) : ''; });
  // The tests that suit the table; all of its kind while it is not filled in.
  const tests = computed(() => (TESTS_OF_KIND[kind.value] ?? []).filter((test) => tableHint.value || test === contingencyTest.value || !contingencyProblem(test, typed.value)));

  const setTable = (table) => { directTable.value = table; };
  function fitTest() {
    const allowed = TESTS_OF_KIND[kind.value] ?? [contingencyTest.value];
    if (!allowed.includes(contingencyTest.value)) [contingencyTest.value] = allowed;
  }
  // A table of counts, one of means and one of events have nothing in common: each waits while the other is there.
  const waiting = {};
  function tableFor(next) {
    const table = toRaw(directTable.value);
    if (familyOf(table.kind) === familyOf(next)) return table;
    return waiting[familyOf(next)] ?? emptyTable(next);
  }
  function putTable(table) {
    const old = toRaw(directTable.value);
    if (familyOf(old.kind) !== familyOf(table.kind)) waiting[familyOf(old.kind)] = old;
    setTable(table);
  }
  /** false when the table does not fit the kind: it stays as it is and the reason is told. */
  function setKind(next) {
    const { table, problem } = changeKind(tableFor(next), next);
    if (problem) { notify(D.value(`refuse.${problem}`), { tone: 'warning' }); return false; }
    putTable(table);
    fitTest();
    if (section.value !== sectionOfKind(next)) open(sectionOfKind(next));
    return true;
  }
  // "Undo" brings back all there was: it is offered only until something is changed again.
  let stopOffer = () => {};
  function offerUndo(message, handler, options = {}) {
    stopOffer();
    const id = notify(message, { ...options, action: { label: D.value('undo'), handler: () => { stopOffer(); handler(); } } });
    stopOffer = watch([directTable, ...Object.values(settingsOf).flatMap((refs) => Object.values(refs))], () => { stopOffer(); dismissToast(id); });
  }
  function clear() {
    const before = toRaw(directTable.value);
    setTable({ ...emptyTable(before.kind), groups: before.groups });
    offerUndo(D.value('cleared'), () => setTable(before));
  }

  // Back to "Data" is back to what was there before; `stay`: to this analysis with the columns of the data.
  let before = null;
  // As App's navigate(), but the focus stays on the tab.
  function open(id) {
    interruptForegroundRun();
    section.value = id;
    clearActiveResult();
  }
  function show(source, { stay = false } = {}) {
    if (source === (active.value ? 'direct' : 'data')) return;
    if (source === 'direct') {
      before = { section: section.value, test: contingencyTest.value };
      contingencySource.value = 'direct';
      // From the contingency table itself: its counts, not the means typed before.
      if (stay && kind.value === 'means') putTable(tableFor('cross'));
      fitTest();
      open(sectionOfKind(kind.value));
      return;
    }
    contingencySource.value = 'data';
    contingencyTest.value = before?.test ?? 'auto';
    open((!stay && before?.section) || (kind.value === 'means' ? 'groups' : 'contingency'));
    before = null;
  }

  // The section can change elsewhere (the list of analyses, a card, other data): the table follows it, or the section what is left.
  watch([section, contingencySource, kind], () => {
    if (contingencySource.value !== 'direct') { if (section.value === 'summary-means') open('groups'); return; }
    if (readsTypedTable(section.value, { contingencySource: 'direct' }) && !active.value) { putTable(tableFor(section.value === 'summary-means' ? 'means' : 'cross')); fitTest(); }
  });

  // Everything beside the table that changes the result.
  const settingsOf = {
    contingency: { contingencyTest, contingencyAlternative, contingencyConfidence, contingencyPrevalence },
    oneProportion: { frequencyTestProportion, frequencyTestAlternative, frequencyTestConfidence },
    'summary-means': { method, ttestMu, ttestAlternative, ttestConfidence, anovaVarEqual, anovaPostHoc },
  };
  /** The examples of the kind of table that is shown; one replaces the table and the settings, and both can be brought back. */
  const examples = computed(() => directExamples(kind.value, locale.value));
  function loadExample(example) {
    const refs = Object.assign({}, ...Object.values(settingsOf));
    const old = { table: toRaw(directTable.value), values: Object.fromEntries(Object.entries(refs).map(([name, setting]) => [name, setting.value])) };
    const used = settingsOf[example.kind === 'events' && example.cells.length === 1 ? 'oneProportion' : sectionOfKind(example.kind)];
    // Settings the example says nothing about are at their defaults: its result does not depend on what was there.
    for (const name of Object.keys(used)) refs[name].value = example.settings[name] ?? analysisOptionDefaults[name];
    putTable(directExampleTable(example, locale.value));
    fitTest();
    offerUndo(D.value('exampleLoaded'), () => {
      for (const [name, value] of Object.entries(old.values)) refs[name].value = value;
      putTable(old.table);
    }, { tone: 'success' });
  }
  const settings = computed(() => settingsOf[oneProportion.value ? 'oneProportion' : sectionOfKind(kind.value)]);
  const calculated = (record) => record?.section === sectionOfKind(kind.value) && record.options?.contingencySource === 'direct'
    && (!record.draft || record.locale === locale.value) && Object.entries(settings.value).every(([name, setting]) => (record.options[name] ?? analysisOptionDefaults[name]) === setting.value)
    && JSON.stringify(record.options.directTable) === JSON.stringify(directTable.value);
  let timer = null;
  function calculate() {
    // An opened card shows its own result until its table is changed.
    if (!active.value || calculated(analysisResult.value)) return;
    if (tableHint.value || testHint.value) {
      interruptForegroundRun();
      if (analysisResult.value || analysisError.value) clearActiveResult();
      return;
    }
    void runAnalysis({ draft: true });
  }
  watch([active, directTable, ...Object.values(settingsOf).flatMap((refs) => Object.values(refs)), locale], () => {
    clearTimeout(timer);
    if (active.value) timer = setTimeout(calculate, DELAY_MS);
  }, { immediate: true });
  onScopeDispose(() => clearTimeout(timer));

  const isDraft = computed(() => active.value && Boolean(analysisResult.value?.draft) && calculated(analysisResult.value));
  function keep() {
    if (!isDraft.value) return;
    keepDraft();
    notify(D.value('kept'), { tone: 'success' });
  }
  return { active, axes, clear, counts: typed, examples, groupCount, isDraft, keep, kind, loadExample, names, oneProportion, setKind, setTable, show, size, table: directTable, tableHint, testHint, tests };
}
