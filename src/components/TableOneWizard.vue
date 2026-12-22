<script setup>
// The Table 1 wizard: first the grouping and the rows, then one step per variable (the grouping first). The person
// sees the histogram or the counts, answers questions about the data, reads the suggestion and its reasons
// (services/table-one-wizard.js), and decides. No normality test (user's decision 2026-12-22). Above the steps, the form
// of the table without numbers (tableOneSkeleton) with the current step's place highlighted, so that the choice is made
// from the data's nature and not from the results. The changes go to the table only with "Apply".
import { computed, nextTick, ref, watch } from 'vue';
import PlotChart from './PlotChart.vue';
import { loadRStatsPlot } from '../services/rstats.js';
import { CATEGORICAL_TESTS, CONTINUOUS_TESTS, defaultTarget, levelItems as initialLevels, mergeLevelItems } from '../services/table-one.js';
import { tableOneSkeleton } from '../services/table-one-format.js';
import { PREFERENCES, SHAPES, VALUE_KINDS, countSmallExpected, suggestCategorical, suggestContinuous } from '../services/table-one-wizard.js';
import { tableOneLabel } from '../i18n/table-one.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  // The data as analyses see them, and the Table 1 settings to start from.
  dataset: { type: Object, required: true },
  settings: { type: Object, required: true },
  rs: { type: Object, default: null },
  locale: { type: String, default: 'en' },
});
const emit = defineEmits(['close', 'apply']);
const label = computed(() => tableOneLabel(props.locale));
const L = (key, params) => label.value(key, params);

const element = ref(null);
const draft = ref(null);
const answers = ref({});
const index = ref(0);
const plot = ref(null);
loadRStatsPlot().then((module) => { plot.value = module; }).catch(() => { /* the histogram is left out */ });

const variableOf = (id) => props.dataset.variables.find((variable) => variable.id === id);
const nameOf = (variable) => variable?.label || variable?.name || '';
const isNumeric = (variable) => ['number', 'integer'].includes(variable?.type);
const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));

watch(() => props.open, async (open) => {
  if (open) {
    draft.value = JSON.parse(JSON.stringify(props.settings));
    answers.value = {};
    index.value = 0;
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    await nextTick();
    element.value?.querySelector('.table-one-wizard-body')?.focus();
  } else if (element.value?.open) {
    element.value.close();
  }
});

const groupVariable = computed(() => (draft.value ? variableOf(draft.value.grouping.column) : null));
const groupItems = computed(() => (groupVariable.value ? mergeLevelItems(draft.value.grouping.levels, groupVariable.value, props.dataset.rows.map((row) => row[groupVariable.value.name])) : []));
const groups = computed(() => {
  if (!groupVariable.value) return [{ key: null, rows: props.dataset.rows }];
  return groupItems.value.filter((item) => item.enabled).map((item) => ({ key: item.value, rows: props.dataset.rows.filter((row) => !isMissing(row[groupVariable.value.name]) && String(row[groupVariable.value.name]) === item.value) }));
});
const steps = computed(() => {
  if (!draft.value) return [];
  return [
    { kind: 'setup' },
    // The grouping's order matters only for trend tests, which need three or more groups (with two, no step).
    ...(groupItems.value.filter((item) => item.enabled).length >= 3 ? [{ kind: 'group' }] : []),
    ...draft.value.targets.filter((target) => variableOf(target.column)).map((target) => ({ kind: target.type, target })),
  ];
});
const step = computed(() => steps.value[index.value] ?? null);
const target = computed(() => step.value?.target ?? null);
const variable = computed(() => (target.value ? variableOf(target.value.column) : step.value?.kind === 'group' ? groupVariable.value : null));
const answer = computed(() => (variable.value ? answers.value[variable.value.id] ?? {} : {}));

// The first step: the grouping and the rows. Rows already in the table keep their settings; new ones start from the
// defaults; the grouping column is not a row.
const valuesOf = (item) => props.dataset.rows.map((row) => row[item.name]);
const candidates = computed(() => props.dataset.variables.filter((item) => item.role !== 'id'));
const groupingCandidates = computed(() => candidates.value.filter((item) => !isNumeric(item) || item.role !== 'continuous'));
const rowCandidates = computed(() => candidates.value.filter((item) => item.id !== draft.value?.grouping.column));
const levelCount = (item) => new Set(valuesOf(item).filter((value) => !isMissing(value)).map(String)).size;
const isRow = (id) => draft.value.targets.some((item) => item.column === id);
function setGrouping(id) {
  const item = variableOf(id);
  draft.value.grouping = { ...draft.value.grouping, column: id || null, levels: item ? initialLevels(item, valuesOf(item)) : [], ordered: item?.role === 'ordinal' };
  draft.value.targets = draft.value.targets.filter((row) => row.column !== id);
}
function toggleRow(item) {
  if (isRow(item.id)) draft.value.targets = draft.value.targets.filter((row) => row.column !== item.id);
  else draft.value.targets.push(defaultTarget(item, valuesOf(item)));
}
function selectAllRows() {
  for (const item of rowCandidates.value) if (!isRow(item.id)) draft.value.targets.push(defaultTarget(item, valuesOf(item)));
}
function clearRows() { draft.value.targets = []; }

// The form of the table, and the place of the current step in it.
const skeleton = computed(() => (draft.value ? tableOneSkeleton(props.dataset, draft.value, L) : null));
const highlightRow = (row) => Boolean(target.value) && row.column === target.value.column;
const highlightColumn = (column) => step.value?.kind === 'group' && column.group;
const preview = ref(null);
watch(index, async () => {
  await nextTick();
  preview.value?.querySelector('.is-current')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});

// Continuous: the values of each group, their histogram (rStats.js histPlotData, one set of cells for all groups).
const groupValues = computed(() => {
  if (!variable.value || step.value?.kind !== 'continuous') return [];
  return groups.value.map((group) => {
    const values = [];
    let missing = 0;
    for (const row of group.rows) {
      const value = row[variable.value.name];
      if (isMissing(value)) missing += 1; else if (Number.isFinite(Number(value))) values.push(Number(value));
    }
    return { key: group.key, values, missing };
  });
});
const histogram = computed(() => {
  if (!plot.value || !groupValues.value.length) return null;
  const all = groupValues.value.flatMap((group) => group.values);
  if (all.length < 2) return null;
  try {
    const overall = plot.value.histPlotData(all).layers.bars;
    const edges = [overall[0].x0, ...overall.map((bar) => bar.x1)];
    const bars = groupValues.value.flatMap((group) => (group.values.length ? plot.value.histPlotData(group.values, { breaks: edges }).layers.bars : []).map((bar) => ({ ...bar, group: group.key ?? '' })));
    return { bars, panels: groupValues.value.length };
  } catch { return null; }
});
const histogramSpec = computed(() => {
  const data = histogram.value;
  if (!data) return null;
  return (Plot, { colors }) => ({
    marginLeft: 44,
    marginRight: data.panels > 1 ? 70 : 20,
    x: { label: nameOf(variable.value) },
    y: { label: L('tableOneWizardCounts'), grid: true },
    ...(data.panels > 1 ? { fy: { label: null, domain: groupValues.value.map((group) => group.key ?? '') } } : {}),
    marks: [
      Plot.rectY(data.bars, { x1: 'x0', x2: 'x1', y: 'count', ...(data.panels > 1 ? { fy: 'group' } : {}), fill: colors.series[0], inset: 0.5 }),
      Plot.ruleY([0]),
    ],
  });
});

// Categorical: counts of each level by group, and the expected counts of the table (rStats.js chisqTest).
const levelItems = computed(() => (target.value && step.value?.kind === 'categorical' ? mergeLevelItems(target.value.levels, variable.value, props.dataset.rows.map((row) => row[variable.value.name])) : []));
const countTable = computed(() => {
  if (!levelItems.value.length) return [];
  const levels = levelItems.value.filter((item) => item.enabled).map((item) => item.value);
  return levels.map((level) => ({ level, counts: groups.value.map((group) => group.rows.filter((row) => !isMissing(row[variable.value.name]) && String(row[variable.value.name]) === level).length) }));
});
const expected = computed(() => {
  if (!props.rs || !groupVariable.value || countTable.value.length < 2 || groups.value.length < 2) return null;
  const table = countTable.value.map((row) => row.counts);
  const keepRows = table.filter((row) => row.some((count) => count > 0));
  const keepColumns = (keepRows[0] ?? []).map((_, j) => keepRows.some((row) => row[j] > 0));
  const trimmed = keepRows.map((row) => row.filter((_, j) => keepColumns[j]));
  if (trimmed.length < 2 || (trimmed[0]?.length ?? 0) < 2) return null;
  try { return countSmallExpected(props.rs.tests.chisqTest(trimmed, { correct: false }).expected); } catch { return null; }
});
const countsSpec = computed(() => {
  const rows = (step.value?.kind === 'group' ? groups.value.map((group) => ({ level: group.key, n: group.rows.length })) : countTable.value.map((row) => ({ level: row.level, n: row.counts.reduce((sum, count) => sum + count, 0) })));
  if (!rows.length) return null;
  return (Plot, { colors }) => ({
    marginLeft: 110,
    x: { label: L('tableOneWizardCounts'), grid: true },
    y: { label: null, domain: rows.map((row) => row.level) },
    marks: [Plot.barX(rows, { y: 'level', x: 'n', fill: colors.series[0] }), Plot.text(rows, { y: 'level', x: 'n', text: 'n', dx: 4, textAnchor: 'start' }), Plot.ruleX([0])],
  });
});

// The suggestion: put into the row as soon as the answers change; the person can change it afterwards.
// Order matters for a categorical row only with three or more levels (trend tests); with two it is not asked.
const askOrder = computed(() => levelItems.value.filter((item) => item.enabled).length >= 3);
const orderedRow = computed(() => Boolean(target.value?.ordered) && askOrder.value);
const suggestion = computed(() => {
  if (step.value?.kind === 'continuous') return suggestContinuous(answer.value);
  if (step.value?.kind === 'categorical') return suggestCategorical({ ordered: orderedRow.value, ...(expected.value ?? {}) });
  return null;
});
function answerQuestion(key, value) {
  answers.value = { ...answers.value, [variable.value.id]: { ...answer.value, [key]: value } };
  if (step.value?.kind === 'continuous') {
    const next = suggestContinuous(answers.value[variable.value.id]);
    Object.assign(target.value, { summary: next.summary, dispersion: next.dispersion, test: 'auto' });
  }
}
function setOrdered(owner, value) {
  owner.ordered = value;
  if (step.value?.kind === 'categorical') target.value.test = suggestCategorical({ ordered: value, ...(expected.value ?? {}) }).test;
}
watch(expected, (value) => {
  if (step.value?.kind === 'categorical' && value && target.value.test === 'auto') target.value.test = suggestCategorical({ ordered: orderedRow.value, ...value }).test;
});
function moveLevel(owner, items, at, change) {
  const to = at + change;
  if (to < 0 || to >= items.length) return;
  const next = items.map((item) => ({ ...item }));
  [next[at], next[to]] = [next[to], next[at]];
  owner.levels = next;
}
function setType(type) {
  target.value.type = type;
  target.value.test = 'auto';
  if (type === 'categorical' && !target.value.levels?.length) target.value.levels = mergeLevelItems([], variable.value, props.dataset.rows.map((row) => row[variable.value.name]));
}
function setSummary(summary) {
  target.value.summary = summary;
  target.value.dispersion = summary === 'median' ? 'iqr' : 'sd';
}
const testChoices = computed(() => (target.value?.type === 'continuous' ? CONTINUOUS_TESTS : CATEGORICAL_TESTS).filter((test) => test !== 'auto' && test !== 'none'));
const summaryText = (summary) => L(summary === 'median' ? 'tableOneSummaryMedianIqr' : 'tableOneSummaryMeanSd');
const groupLabel = (key) => key ?? L('tableOneOverall');
// The charts of the wizard: one size, not the dialog's width (width = 1.5 × height; narrower on a small screen).
const CHART_HEIGHT = 240;
const chartBox = { width: CHART_HEIGHT * 1.5 + 'px' };

function apply() {
  emit('apply', draft.value);
}
</script>

<template>
  <dialog ref="element" class="table-one-wizard m-auto w-[min(60rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="table-one-wizard-title" @cancel.prevent="emit('close')">
    <div v-if="open && draft" class="flex h-[min(46rem,88vh)] flex-col gap-3 p-6">
      <div class="table-one-wizard-head">
        <h2 id="table-one-wizard-title" class="m-0 text-xl font-bold leading-snug">{{ L('tableOneWizardTitle') }}</h2>
        <p class="m-0 ui-help">{{ L('tableOneWizardIntro') }}</p>
        <p v-if="steps.length" class="m-0 table-one-wizard-step" aria-live="polite">{{ L('tableOneWizardStep', { current: index + 1, total: steps.length }) }}</p>
      </div>

      <!-- Only once something is chosen (a grouping or a row), so that the table appears with the first choice. -->
      <div v-if="skeleton && (draft.grouping.column || draft.targets.length)" ref="preview" class="table-one-wizard-preview" :aria-label="L('tableOneWizardPreview')" role="region" tabindex="0">
        <table class="result-table table-one-skeleton">
          <caption>{{ L('tableOneWizardPreview') }}</caption>
          <thead><tr><th scope="col"></th>
            <th v-for="column in skeleton.columns" :key="column.key" scope="col" :class="{ 'is-current': highlightColumn(column) }">{{ column.label }}</th>
            <th v-if="skeleton.showP" scope="col">{{ L('tableOnePValue') }}</th></tr></thead>
          <tbody>
            <tr v-for="(row, at) in skeleton.rows" :key="at" :class="['table-one-skeleton-row--' + row.kind, { 'is-current': highlightRow(row) }]">
              <th scope="row">{{ row.label }}</th>
              <td v-for="column in skeleton.columns" :key="column.key" :class="{ 'is-current': highlightColumn(column) }">{{ row.pattern ?? '' }}</td>
              <td v-if="skeleton.showP">{{ skeleton.testName(row.test) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section v-if="step" class="table-one-wizard-body min-h-0 flex-1 overflow-auto" tabindex="-1" :aria-label="variable ? nameOf(variable) : L('tableOneWizardSetupTitle')">
        <!-- The grouping and the rows. -->
        <template v-if="step.kind === 'setup'">
          <h3>{{ L('tableOneWizardSetupTitle') }}</h3>
          <p class="m-0 ui-help">{{ L('tableOneWizardSetupHint') }}</p>
          <label class="table-one-wizard-field"><span>{{ L('tableOneGrouping') }}</span>
            <select id="table-one-wizard-grouping" :value="draft.grouping.column || ''" @change="setGrouping($event.target.value)">
              <option value="">{{ L('tableOneNoGrouping') }}</option>
              <option v-for="item in groupingCandidates" :key="item.id" :value="item.id">{{ nameOf(item) }} ({{ L('tableOneWizardLevelCount', { count: levelCount(item) }) }})</option>
            </select></label>
          <fieldset class="table-one-wizard-rows"><legend>{{ L('tableOneWizardSetupRows') }}</legend>
            <div class="table-one-wizard-row-actions">
              <button type="button" class="ui-button ui-button--text" @click="selectAllRows">{{ L('tableOneWizardSelectAll') }}</button>
              <button type="button" class="ui-button ui-button--text" @click="clearRows">{{ L('tableOneWizardSelectNone') }}</button>
            </div>
            <label v-for="item in rowCandidates" :key="item.id"><input type="checkbox" :checked="isRow(item.id)" @change="toggleRow(item)"> {{ nameOf(item) }}
              <small>{{ L(isNumeric(item) && item.role === 'continuous' ? 'tableOneWizardKindNumber' : 'tableOneWizardKindCategory') }}</small></label>
          </fieldset>
        </template>

        <!-- The grouping. -->
        <template v-else-if="step.kind === 'group'">
          <h3>{{ L('tableOneWizardGroupTitle', { name: nameOf(groupVariable) }) }}</h3>
          <div v-if="countsSpec" class="table-one-wizard-chart" :style="chartBox"><PlotChart :spec="countsSpec" :title="nameOf(groupVariable)" :height="CHART_HEIGHT" :locale="locale" /></div>
          <fieldset class="table-one-wizard-question"><legend>{{ L('tableOneWizardGroupQuestion') }}</legend>
            <label><input type="radio" name="table-one-wizard-group-ordered" :checked="draft.grouping.ordered" @change="setOrdered(draft.grouping, true)"> {{ L('tableOneWizardYes') }}</label>
            <label><input type="radio" name="table-one-wizard-group-ordered" :checked="!draft.grouping.ordered" @change="setOrdered(draft.grouping, false)"> {{ L('tableOneWizardNo') }}</label>
          </fieldset>
          <ol v-if="draft.grouping.ordered" class="table-one-wizard-order" :aria-label="L('tableOneWizardOrder')">
            <li v-for="(item, at) in groupItems" :key="item.value"><span>{{ item.value }}</span>
              <button type="button" class="ui-button ui-button--text" :aria-label="L('tableOneMoveUp') + ': ' + item.value" :disabled="at === 0" @click="moveLevel(draft.grouping, groupItems, at, -1)">↑</button>
              <button type="button" class="ui-button ui-button--text" :aria-label="L('tableOneMoveDown') + ': ' + item.value" :disabled="at === groupItems.length - 1" @click="moveLevel(draft.grouping, groupItems, at, 1)">↓</button></li>
          </ol>
        </template>

        <!-- A continuous variable: the histogram and three questions. -->
        <template v-else-if="step.kind === 'continuous'">
          <h3>{{ nameOf(variable) }}</h3>
          <p class="table-one-wizard-counts">
            <span v-for="group in groupValues" :key="group.key ?? ''">{{ groupLabel(group.key) }}: {{ L('tableOneWizardNMissing', { n: group.values.length, missing: group.missing }) }}</span>
          </p>
          <div v-if="histogramSpec" class="table-one-wizard-chart" :style="chartBox"><PlotChart :spec="histogramSpec" :title="nameOf(variable)" :height="CHART_HEIGHT" :locale="locale" /></div>
          <fieldset class="table-one-wizard-question" data-question="kind"><legend>{{ L('tableOneWizardKindQuestion') }}</legend>
            <label v-for="kind in VALUE_KINDS" :key="kind"><input type="radio" :name="'table-one-wizard-kind-' + variable.id" :checked="answer.kind === kind" @change="answerQuestion('kind', kind)"> {{ L('tableOneWizardKind_' + kind) }}</label>
          </fieldset>
          <fieldset class="table-one-wizard-question" data-question="shape"><legend>{{ L('tableOneWizardShapeQuestion') }}</legend>
            <label v-for="shape in SHAPES" :key="shape"><input type="radio" :name="'table-one-wizard-shape-' + variable.id" :checked="answer.shape === shape" @change="answerQuestion('shape', shape)"> {{ L('tableOneWizardShape_' + shape) }}</label>
          </fieldset>
          <fieldset class="table-one-wizard-question" data-question="preference"><legend>{{ L('tableOneWizardPreferenceQuestion') }}</legend>
            <label v-for="preference in PREFERENCES" :key="preference"><input type="radio" :name="'table-one-wizard-preference-' + variable.id" :checked="answer.preference === preference" @change="answerQuestion('preference', preference)"> {{ L('tableOneWizardPreference_' + preference) }}</label>
          </fieldset>
          <div class="table-one-wizard-suggestion" aria-live="polite">
            <h4>{{ L('tableOneWizardSuggestion') }}: {{ summaryText(suggestion.summary) }}</h4>
            <p v-for="reason in suggestion.reasons" :key="reason">{{ L(reason) }}</p>
            <p v-for="note in suggestion.notes" :key="note" class="table-one-wizard-note">{{ L(note) }}</p>
          </div>
          <fieldset class="table-one-wizard-decision"><legend>{{ L('tableOneWizardDecision') }}</legend>
            <label><span>{{ L('tableOneType') }}</span>
              <select :value="target.type" @change="setType($event.target.value)">
                <option value="continuous">{{ L('tableOneTypeContinuous') }}</option><option value="categorical">{{ L('tableOneTypeCategorical') }}</option>
              </select></label>
            <label><span>{{ L('tableOneSummary') }}</span>
              <select :value="target.summary" @change="setSummary($event.target.value)"><option value="mean">{{ L('tableOneSummaryMeanSd') }}</option><option value="median">{{ L('tableOneSummaryMedianIqr') }}</option></select></label>
            <label v-if="groupVariable"><span>{{ L('tableOneTest') }}</span>
              <select v-model="target.test"><option value="auto">{{ L('tableOneWizardAuto') }}</option><option v-for="test in testChoices" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option><option value="none">{{ L('tableOneTestNone') }}</option></select></label>
            <p v-else class="ui-help">{{ L('tableOneWizardNoGroupTests') }}</p>
          </fieldset>
        </template>

        <!-- A categorical variable: the counts, the order and the expected counts. -->
        <template v-else>
          <h3>{{ nameOf(variable) }}</h3>
          <div v-if="countsSpec" class="table-one-wizard-chart" :style="chartBox"><PlotChart :spec="countsSpec" :title="nameOf(variable)" :height="CHART_HEIGHT" :locale="locale" /></div>
          <fieldset v-if="askOrder" class="table-one-wizard-question"><legend>{{ L('tableOneWizardOrderedQuestion') }}</legend>
            <label><input type="radio" :name="'table-one-wizard-ordered-' + variable.id" :checked="target.ordered" @change="setOrdered(target, true)"> {{ L('tableOneWizardYes') }}</label>
            <label><input type="radio" :name="'table-one-wizard-ordered-' + variable.id" :checked="!target.ordered" @change="setOrdered(target, false)"> {{ L('tableOneWizardNo') }}</label>
          </fieldset>
          <ol v-if="orderedRow" class="table-one-wizard-order" :aria-label="L('tableOneWizardOrder')">
            <li v-for="(item, at) in levelItems" :key="item.value"><span>{{ item.value }}</span>
              <button type="button" class="ui-button ui-button--text" :aria-label="L('tableOneMoveUp') + ': ' + item.value" :disabled="at === 0" @click="moveLevel(target, levelItems, at, -1)">↑</button>
              <button type="button" class="ui-button ui-button--text" :aria-label="L('tableOneMoveDown') + ': ' + item.value" :disabled="at === levelItems.length - 1" @click="moveLevel(target, levelItems, at, 1)">↓</button></li>
          </ol>
          <p v-if="expected" class="table-one-wizard-expected">{{ L('tableOneWizardExpected', { small: expected.smallCells, cells: expected.cells, min: expected.minExpected.toFixed(2) }) }}</p>
          <div v-if="suggestion.reasons.length" class="table-one-wizard-suggestion" aria-live="polite">
            <h4>{{ L('tableOneWizardSuggestion') }}: {{ suggestion.test === 'auto' ? L('tableOneWizardAuto') : L('tableOneTest.' + suggestion.test) }}</h4>
            <p v-for="reason in suggestion.reasons" :key="reason">{{ L(reason) }}</p>
          </div>
          <fieldset class="table-one-wizard-decision"><legend>{{ L('tableOneWizardDecision') }}</legend>
            <label v-if="groupVariable"><span>{{ L('tableOneTest') }}</span>
              <select v-model="target.test"><option value="auto">{{ L('tableOneWizardAuto') }}</option><option v-for="test in testChoices" :key="test" :value="test">{{ L('tableOneTest.' + test) }}</option><option value="none">{{ L('tableOneTestNone') }}</option></select></label>
            <p v-else class="ui-help">{{ L('tableOneWizardNoGroupTests') }}</p>
          </fieldset>
        </template>
      </section>

      <div class="flex flex-wrap justify-end gap-2">
        <button type="button" class="table-one-wizard-cancel ui-button ui-button--secondary" @click="emit('close')">{{ L('tableOneWizardCancel') }}</button>
        <button type="button" class="ui-button ui-button--secondary" :disabled="index === 0" @click="index -= 1">{{ L('tableOneWizardBack') }}</button>
        <button v-if="index < steps.length - 1" type="button" class="table-one-wizard-next ui-button ui-button--primary" @click="index += 1">{{ L('tableOneWizardNext') }}</button>
        <button type="button" class="table-one-wizard-apply ui-button" :class="index < steps.length - 1 ? 'ui-button--secondary' : 'ui-button--primary'" @click="apply">{{ L('tableOneWizardApply') }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.table-one-wizard::backdrop { background: rgb(0 0 0 / 0.4); }
/* The dialog sits in the centre pane, whose scrollbars are transparent until hovered (main.css); scrollbar-color is
   inherited, so the dialog's scrolling regions would show no scrollbar. Give them a visible one. */
.table-one-wizard { scrollbar-color: var(--theme-border-hover) transparent; scrollbar-width: auto; }
.table-one-wizard-step { color: var(--theme-text-secondary); font-size: 14px; }
.table-one-wizard-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; align-content: start; padding-right: 4px; }
.table-one-wizard-body:focus { outline: none; }
.table-one-wizard-body h3 { margin: 0; font-size: 18px; }
.table-one-wizard-body h4 { margin: 0 0 4px; font-size: 15px; }
.table-one-wizard-counts { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; font-size: 14px; color: var(--theme-text-secondary); }
.table-one-wizard-question, .table-one-wizard-decision { display: grid; gap: 6px; margin: 0; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; }
.table-one-wizard-question legend, .table-one-wizard-decision legend { padding: 0 4px; font-weight: 700; }
.table-one-wizard-question label { display: flex; align-items: flex-start; gap: 8px; }
.table-one-wizard-question input { margin-top: 4px; }
.table-one-wizard-decision label { display: grid; gap: 4px; }
.table-one-wizard-decision select {
  min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit;
}
.table-one-wizard-suggestion { padding: 10px 12px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); border-radius: 4px; }
.table-one-wizard-suggestion p { margin: 4px 0 0; }
.table-one-wizard-note { color: var(--theme-text-secondary); }
.table-one-wizard-expected { margin: 0; font-size: 14px; }
.table-one-wizard-chart { max-width: 100%; }
/* A fieldset is as wide as its content by default, and a select as its longest choice: both follow the dialog's width. */
.table-one-wizard-body fieldset { min-width: 0; }
.table-one-wizard-body select { width: 100%; min-width: 0; max-width: 100%; }
.table-one-wizard-order { display: grid; gap: 2px; margin: 0; padding-left: 24px; }
.table-one-wizard-order li > span { display: inline-block; min-width: 8rem; }
/* The form of the table: about a third of the dialog, scrolled on its own; the current step's place highlighted. */
.table-one-wizard-preview { flex: 0 0 auto; max-height: 32%; overflow: auto; border: 1px solid var(--line); border-radius: 8px; }
@media (max-width: 640px) { .table-one-wizard-preview { max-height: 24%; } }
.table-one-skeleton { font-size: 13px; }
.table-one-skeleton caption { padding: 6px 10px; text-align: left; font-weight: 700; color: var(--theme-text-secondary); }
.table-one-skeleton th, .table-one-skeleton td { padding: 4px 10px; white-space: pre; }
.table-one-skeleton td { color: var(--theme-text-secondary); }
.table-one-skeleton th[scope="row"] { font-weight: 400; background: transparent; }
.table-one-skeleton .is-current { background: color-mix(in srgb, var(--theme-brand-primary) 16%, var(--theme-bg-primary)); color: var(--theme-text-primary); }
.table-one-skeleton tr.is-current > th[scope="row"] { box-shadow: inset 4px 0 0 var(--theme-brand-primary); font-weight: 700; }
.table-one-skeleton thead th.is-current { box-shadow: inset 0 -4px 0 var(--theme-brand-primary); }
.table-one-wizard-field { display: grid; gap: 4px; }
.table-one-wizard-field select {
  min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit;
}
.table-one-wizard-rows { display: grid; gap: 4px; margin: 0; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; }
.table-one-wizard-rows legend { padding: 0 4px; font-weight: 700; }
.table-one-wizard-rows label { display: flex; align-items: baseline; gap: 8px; }
.table-one-wizard-rows small { color: var(--theme-text-secondary); }
.table-one-wizard-row-actions { display: flex; gap: 8px; }
</style>
