<script setup>
// The Table 1 wizard: one step per variable (the grouping first). The person sees the histogram or the counts,
// answers questions about the data, reads the suggestion and its reasons (services/table-one-wizard.js), and decides.
// No normality test (user's decision 2026-12-22). The changes go to the table only with "Apply".
import { computed, nextTick, ref, watch } from 'vue';
import PlotChart from './PlotChart.vue';
import { loadRStatsPlot } from '../services/rstats.js';
import { CATEGORICAL_TESTS, CONTINUOUS_TESTS, mergeLevelItems } from '../services/table-one.js';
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
    ...(groupVariable.value ? [{ kind: 'group' }] : []),
    ...draft.value.targets.filter((target) => variableOf(target.column)).map((target) => ({ kind: target.type, target })),
  ];
});
const step = computed(() => steps.value[index.value] ?? null);
const target = computed(() => step.value?.target ?? null);
const variable = computed(() => (target.value ? variableOf(target.value.column) : groupVariable.value));
const answer = computed(() => (variable.value ? answers.value[variable.value.id] ?? {} : {}));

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
    marginRight: data.panels > 1 ? 90 : 20,
    x: { label: nameOf(variable.value) },
    y: { label: L('tableOneWizardCounts'), grid: true },
    ...(data.panels > 1 ? { fy: { label: null } } : {}),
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
const suggestion = computed(() => {
  if (step.value?.kind === 'continuous') return suggestContinuous(answer.value);
  if (step.value?.kind === 'categorical') return suggestCategorical({ ordered: target.value?.ordered, ...(expected.value ?? {}) });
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
  if (step.value?.kind === 'categorical' && value && target.value.test === 'auto') target.value.test = suggestCategorical({ ordered: target.value.ordered, ...value }).test;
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

      <section v-if="step" class="table-one-wizard-body min-h-0 flex-1 overflow-auto" tabindex="-1" :aria-label="nameOf(variable)">
        <!-- The grouping. -->
        <template v-if="step.kind === 'group'">
          <h3>{{ L('tableOneWizardGroupTitle', { name: nameOf(groupVariable) }) }}</h3>
          <PlotChart v-if="countsSpec" :spec="countsSpec" :title="nameOf(groupVariable)" :height="Math.max(120, 34 * groups.length + 50)" :locale="locale" />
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
          <PlotChart v-if="histogramSpec" :spec="histogramSpec" :title="nameOf(variable)" :height="Math.min(420, 110 * groupValues.length + 60)" :locale="locale" />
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
          <PlotChart v-if="countsSpec" :spec="countsSpec" :title="nameOf(variable)" :height="Math.max(120, 34 * countTable.length + 50)" :locale="locale" />
          <fieldset class="table-one-wizard-question"><legend>{{ L('tableOneWizardOrderedQuestion') }}</legend>
            <label><input type="radio" :name="'table-one-wizard-ordered-' + variable.id" :checked="target.ordered" @change="setOrdered(target, true)"> {{ L('tableOneWizardYes') }}</label>
            <label><input type="radio" :name="'table-one-wizard-ordered-' + variable.id" :checked="!target.ordered" @change="setOrdered(target, false)"> {{ L('tableOneWizardNo') }}</label>
          </fieldset>
          <ol v-if="target.ordered" class="table-one-wizard-order" :aria-label="L('tableOneWizardOrder')">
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
.table-one-wizard-step { color: var(--theme-text-secondary); font-size: 14px; }
.table-one-wizard-body { display: grid; gap: 12px; align-content: start; padding-right: 4px; }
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
.table-one-wizard-order { display: grid; gap: 2px; margin: 0; padding-left: 24px; }
.table-one-wizard-order li > span { display: inline-block; min-width: 8rem; }
</style>
