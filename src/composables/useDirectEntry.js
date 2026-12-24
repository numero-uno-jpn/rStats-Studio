import { computed, onScopeDispose, toRaw, watch } from 'vue';
import { directAxes, directNames, directText } from '../i18n/direct-entry.js';
import { TESTS_OF_KIND, contingencyProblem } from '../services/contingency.js';
import { activeSize, changeKind, countsOf, emptyTable, tableNames, tableProblem } from '../services/count-table.js';
import { notify } from './useNotifications.js';

const DELAY_MS = 300;

/**
 * The direct input (docs/UI_SPECIFICATION.ja.md §37): the left pane's tab with a table of counts typed by hand, for the
 * analysis `contingency`. The table and its kind are analysis settings (directTable, contingencySource), so a card keeps
 * them. Every change is calculated after a moment and shown as a draft; only "Keep in the notebook" makes it a card.
 */
export function useDirectEntry(ctx) {
  const { analysisOptionDefaults, analysisError, analysisResult, clearActiveResult, contingencyAlternative, contingencyConfidence, contingencyPrevalence, contingencySource, contingencyTest, directTable, interruptForegroundRun, keepDraft, locale, runAnalysis, section, t } = ctx;
  const D = computed(() => directText(locale.value));
  const active = computed(() => section.value === 'contingency' && contingencySource.value === 'direct');
  const kind = computed(() => directTable.value.kind);
  const names = computed(() => tableNames(directTable.value, directNames(locale.value, kind.value)));
  const axes = computed(() => directAxes(locale.value, directTable.value));
  const size = computed(() => ({ ...activeSize(directTable.value), n: typed.value.n }));
  const typed = computed(() => countsOf(directTable.value, directNames(locale.value, kind.value)));

  // Why nothing is calculated yet, in words ('' when it can be).
  const tableHint = computed(() => { const problem = tableProblem(directTable.value); return problem ? D.value(`problem.${problem}`) : ''; });
  const testHint = computed(() => { const problem = tableHint.value ? null : contingencyProblem(contingencyTest.value, typed.value); return problem ? t(problem) : ''; });
  // The tests that suit the table; all of its kind while it is not filled in.
  const tests = computed(() => TESTS_OF_KIND[kind.value].filter((test) => tableHint.value || test === contingencyTest.value || !contingencyProblem(test, typed.value)));

  const setTable = (table) => { directTable.value = table; };
  function fitTest() {
    const allowed = TESTS_OF_KIND[kind.value];
    if (!allowed.includes(contingencyTest.value)) [contingencyTest.value] = allowed;
  }
  /** false when the table does not fit the kind: it stays as it is and the reason is told. */
  function setKind(next) {
    const { table, problem } = changeKind(toRaw(directTable.value), next);
    if (problem) { notify(D.value(`refuse.${problem}`), { tone: 'warning' }); return false; }
    setTable(table);
    fitTest();
    return true;
  }
  function clear() {
    const before = toRaw(directTable.value);
    setTable({ ...emptyTable(before.kind), groups: before.groups });
    notify(D.value('cleared'), { action: { label: D.value('undo'), handler: () => setTable(before) } });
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
      fitTest();
      open('contingency');
      return;
    }
    contingencySource.value = 'data';
    contingencyTest.value = before?.test ?? 'auto';
    open((!stay && before?.section) || 'contingency');
    before = null;
  }

  // Everything beside the table that changes the result.
  const settings = { contingencyTest, contingencyAlternative, contingencyConfidence, contingencyPrevalence };
  const calculated = (record) => record?.section === 'contingency' && record.options?.contingencySource === 'direct'
    && (!record.draft || record.locale === locale.value) && Object.entries(settings).every(([name, setting]) => (record.options[name] ?? analysisOptionDefaults[name]) === setting.value)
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
  watch([active, directTable, ...Object.values(settings), locale], () => {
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
  return { active, axes, clear, counts: typed, isDraft, keep, kind, names, setKind, setTable, show, size, table: directTable, tableHint, testHint, tests };
}
