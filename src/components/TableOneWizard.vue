<script setup>
// The Table 1 wizard: whether p-values are wanted, the grouping and the rows, then the variables one by one. Every
// question is a card (WizardCard) holding the data needed to answer it; an answer brings the next card up from below.
// A continuous row without tests is asked how it is shown, one with tests what is compared: the tests answer different
// questions, so the aim chooses, not the distribution (services/table-one-wizard.js; user's decision 2026-12-27). The
// answers are kept in the rows (`wizard`), so they are there when the wizard is opened again. Above, the form of the table without numbers (tableOneSkeleton); no card shows
// a p-value. The changes go to the table only with "Apply".
import ColumnPages from './ColumnPages.vue';
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import PlotFigure from './PlotFigure.vue';
import AnalysisVariablePicker from './AnalysisVariablePicker.vue';
import WizardCard from './WizardCard.vue';
import WizardDataFigure from './WizardDataFigure.vue';
import SortableList from './SortableList.vue';
import TestChoices from './TestChoices.vue';
import { MISSING, OTHER, OVERALL, buildTableOne, defaultTableOneOptions, defaultTarget, levelItems as initialLevels, mergeLevelItems, usedTest, resolveTest } from '../services/table-one.js';
import { createTableOneFormatter, tableOneSkeleton } from '../services/table-one-format.js';
import { moveItem } from '../services/sortable.js';
import { smoothScroller } from '../services/smooth-scroll.js';
import { CENTRES, adviseCentre, centreAnswer, centreChoice, describeShape, orderMatters, recommendTest, testContext, testSetting } from '../services/table-one-wizard.js';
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
// The form of the table is shown in the result language (§29), as the table will be; the questions in the UI's.
const resultLanguage = inject('resultLanguage', null);
const resultLabel = computed(() => tableOneLabel(resultLanguage?.resultLocale.value ?? props.locale));
const R = (key, params) => resultLabel.value(key, params);

const element = ref(null);
const body = ref(null);
const draft = ref(null);
const index = ref(0);
// A table that already has rows has its p-value setting decided; an empty one is asked with nothing chosen.
const purposeAnswered = ref(false);

const variableOf = (id) => props.dataset.variables.find((variable) => variable.id === id);
const nameOf = (variable) => variable?.label || variable?.name || '';
const isNumeric = (variable) => ['number', 'integer'].includes(variable?.type);
const isMissing = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));

watch(() => props.open, async (open) => {
  if (open) {
    draft.value = JSON.parse(JSON.stringify(props.settings));
    draft.value.options = { ...defaultTableOneOptions(), ...draft.value.options };
    purposeAnswered.value = draft.value.targets.length > 0;
    index.value = 0;
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    await nextTick();
    body.value?.focus();
  } else if (element.value?.open) {
    element.value.close();
  }
});

const groupVariable = computed(() => (draft.value ? variableOf(draft.value.grouping.column) : null));
const groupItems = computed(() => (groupVariable.value ? mergeLevelItems(draft.value.grouping.levels, groupVariable.value, props.dataset.rows.map((row) => row[groupVariable.value.name])) : []));
const groupCount = computed(() => groupItems.value.filter((item) => item.enabled).length);
const grouped = computed(() => Boolean(groupVariable.value));
const withTests = computed(() => grouped.value && Boolean(draft.value?.options.showPValue));
const rowTargets = computed(() => (draft.value?.targets ?? []).filter((item) => variableOf(item.column)));
const steps = computed(() => {
  if (!draft.value) return [];
  return [
    { kind: 'purpose' },
    { kind: 'setup' },
    // The grouping's order matters only for trend tests: three or more groups, and p-values wanted.
    ...(withTests.value && groupCount.value >= 3 ? [{ kind: 'group' }] : []),
    ...rowTargets.value.map((item) => ({ kind: item.type, target: item })),
  ];
});
const step = computed(() => steps.value[index.value] ?? null);
const target = computed(() => step.value?.target ?? null);
const variable = computed(() => (target.value ? variableOf(target.value.column) : null));

function setPurpose(value) {
  draft.value.options.showPValue = value;
  purposeAnswered.value = true;
}

// The grouping and the rows. Rows already in the table keep their settings; new ones start from the defaults; the
// grouping column is not a row.
const valuesOf = (item) => props.dataset.rows.map((row) => row[item.name]);
const missingCount = (item) => valuesOf(item).filter(isMissing).length;
const candidates = computed(() => props.dataset.variables.filter((item) => item.role !== 'id'));
// Offered here only when the table already has continuous columns, so that the field says what the table is; they are
// chosen in the settings of the table.
const BY_CONTINUOUS = '__continuous';
const otherGroupings = computed(() => (props.settings.grouping.byContinuous ? [{ value: BY_CONTINUOUS, label: L('tableOneByContinuous') }] : []));
const groupingCandidates = computed(() => candidates.value.filter((item) => !isNumeric(item) || item.role !== 'continuous'));
const rowCandidates = computed(() => candidates.value.filter((item) => item.id !== draft.value?.grouping.column));
const levelCount = (item) => new Set(valuesOf(item).filter((value) => !isMissing(value)).map(String)).size;
const isRow = (id) => draft.value.targets.some((item) => item.column === id);
function setGrouping(id) {
  const item = variableOf(id);
  draft.value.grouping = { ...draft.value.grouping, column: item?.id ?? null, byContinuous: id === BY_CONTINUOUS, levels: item ? initialLevels(item, valuesOf(item)) : [], ordered: item?.role === 'ordinal' };
  draft.value.targets = draft.value.targets.filter((row) => row.column !== id);
}
function toggleRow(item) {
  if (isRow(item.id)) draft.value.targets = draft.value.targets.filter((row) => row.column !== item.id);
  else draft.value.targets.push(defaultTarget(item, valuesOf(item)));
}
function selectAllRows() {
  const rows = new Set(draft.value.targets.map((item) => item.column));
  draft.value.targets.push(...rowCandidates.value.filter((item) => !rows.has(item.id)).map((item) => defaultTarget(item, valuesOf(item))));
}
function clearRows() { draft.value.targets = []; }


// The table's own model (services/table-one.js) without p-values and SMD: the numbers of the cards, the size and the
// expected counts of each categorical row. The app calculates no test here.
const model = computed(() => {
  if (!draft.value || !props.rs || !rowTargets.value.length) return null;
  const options = { ...draft.value.options, showPValue: false, showSMD: false, showOverall: true };
  const built = buildTableOne(props.dataset, { ...draft.value, continuousColumns: [], targets: rowTargets.value, options }, props.rs);
  return built.error ? null : built;
});
const headRow = (column) => model.value?.rows.find((row) => row.column === column && (row.kind === 'continuous' || row.kind === 'categorical')) ?? null;
const row = computed(() => (target.value ? headRow(target.value.column) : null));
const formatter = computed(() => createTableOneFormatter({ locale: props.locale, label: L, options: draft.value?.options ?? defaultTableOneOptions() }));

// The form of the table, and the place of the current step in it.
const skeleton = computed(() => (draft.value ? tableOneSkeleton(props.dataset, draft.value, R, (column, test) => usedTest(test, headRow(column)?.expected)) : null));
const highlightRow = (item) => Boolean(target.value) && item.column === target.value.column;
const highlightColumn = (column) => step.value?.kind === 'group' && column.group;
const preview = ref(null);

// The groups of the cards: the tested columns, or everything without a grouping.
const columnName = (column) => (column.key === OVERALL ? L('tableOneOverall') : column.key === OTHER ? L('tableOneOther') : column.key === MISSING ? L('tableOneMissing') : column.label);
const groupColumns = computed(() => {
  const columns = (model.value?.columns ?? []).filter((column) => column.group);
  return columns.length ? columns : (model.value?.columns ?? []).filter((column) => column.key === OVERALL);
});
const numbersOf = (rows, name) => rows.map((item) => item[name]).filter((value) => !isMissing(value)).map(Number).filter(Number.isFinite);
const groupData = computed(() => {
  if (step.value?.kind !== 'continuous' || !row.value) return [];
  return groupColumns.value.map((column) => ({ label: columnName(column), values: numbersOf(column.rows, variable.value.name), cell: row.value.cells[column.key] }));
});
const centreText = (cell, centre) => formatter.value.continuous(cell, { summary: centre, dispersion: centre === 'median' ? 'iqr' : 'sd' });

// What the histograms show, in words.
function shapeOf(item) {
  const name = variableOf(item.column)?.name;
  if (!props.rs || !name || !headRow(item.column) || !groupColumns.value.length) return null;
  return describeShape(props.rs, groupColumns.value.map((column) => numbersOf(column.rows, name)));
}
const shape = computed(() => (step.value?.kind === 'continuous' ? shapeOf(target.value) : null));
const numberText = (value) => new Intl.NumberFormat(props.locale, { maximumSignificantDigits: 6 }).format(value);
const seen = computed(() => {
  const data = shape.value;
  if (!data) return [];
  const right = data.side === 'right';
  const form = { symmetric: 'SeeSymmetric', slight: right ? 'SeeSlightRight' : 'SeeSlightLeft', clear: right ? 'SeeRight' : 'SeeLeft', unclear: 'SeeUnclear' }[data.form];
  const values = data.outliers.slice(0, 5).map(numberText).join(', ') + (data.outliers.length > 5 ? ', …' : '');
  return [
    L('tableOneWizard' + form),
    ...(data.outliers.length ? [L('tableOneWizardSeeOutliers', { count: data.outliers.length, values })] : []),
    ...(data.small && data.form !== 'unclear' ? [L('tableOneWizardSeeSmall', { n: data.smallest })] : []),
  ];
});
const stands = computed(() => shape.value?.form === 'clear' || Boolean(shape.value?.outliers.length));

// The answers of a continuous row. `comparing`: the row gets a test, so the question is what is compared.
const answer = computed(() => target.value?.wizard ?? {});
const choice = computed(() => centreChoice(answer.value));
const isCompared = (item) => withTests.value && (headRow(item.column)?.groupCount ?? 0) >= 2;
const comparing = computed(() => step.value?.kind === 'continuous' && isCompared(target.value));
const centreOptions = computed(() => CENTRES.map((centre) => {
  const name = { mean: 'Mean', median: 'Median', unsure: 'Unsure' }[centre];
  if (!comparing.value) return { centre, text: L('tableOneWizardShow' + name), help: L('tableOneWizardShow' + name + 'Help') };
  return { centre, text: L('tableOneWizardCompare' + name + (centre === 'median' && row.value.groupCount > 2 ? 'More' : '')), help: L('tableOneWizardCompare' + name + 'Help') };
}));
function answerCentre(centre, item = target.value) {
  const summary = centre === 'unsure' ? adviseCentre(shapeOf(item), isCompared(item)).summary : centre;
  item.wizard = centre === 'unsure' ? { centre, pick: summary } : { centre };
  if (item.summary !== summary) Object.assign(item, { summary, dispersion: summary === 'median' ? 'iqr' : 'sd' });
  item.test = 'auto';
  if (withTests.value) setTest(recommendedFor(item)?.test, item);
}

// "Not sure" follows what the table is: other groups, or p-values wanted after all, may change what is advised.
const outdated = computed(() => rowTargets.value.filter((item) => item.type === 'continuous' && item.wizard?.centre === 'unsure' && shapeOf(item)
  && adviseCentre(shapeOf(item), isCompared(item)).summary !== item.wizard.pick));
watch(outdated, (items) => { for (const item of items) answerCentre('unsure', item); });
const reasonText = computed(() => {
  // The words about a test hold for the advised one; with another the row is only described.
  const advised = comparing.value && currentTest.value === recommended.value?.test;
  if (centreAnswer(answer.value) === 'unsure' && (advised || !comparing.value)) return L(adviseCentre(shape.value, comparing.value).reason);
  if (advised) return L(choice.value === 'mean' ? 'tableOneWizardReasonCompareMean' : 'tableOneWizardReasonCompareRanks');
  return L(choice.value === 'mean' ? 'tableOneWizardReasonMean' : 'tableOneWizardReasonMedian');
});

// The order of a categorical row's levels is asked only where it changes the test.
const askOrder = computed(() => step.value?.kind === 'categorical' && withTests.value && Boolean(row.value)
  && orderMatters({ levelCount: row.value.levelCount, groupCount: row.value.groupCount, groupOrdered: draft.value.grouping.ordered }));
const orderAnswered = computed(() => Boolean(target.value?.ordered || target.value?.wizard?.order));
function answerOrder(value) {
  target.value.ordered = value;
  target.value.wizard = { ...answer.value, order: true };
  setTest(recommended.value?.test);
}
const levelItems = computed(() => (step.value?.kind === 'categorical' ? mergeLevelItems(target.value.levels, variable.value, valuesOf(variable.value)) : []));

// The recommendation and the test the row uses now; the others are in TestChoices.
const contextOf = (item) => { const data = headRow(item?.column); return data ? testContext(data, { groupOrdered: draft.value.grouping.ordered }) : null; };
const recommendedFor = (item) => { const found = withTests.value ? contextOf(item) : null; return found ? recommendTest(found) : null; };
const context = computed(() => contextOf(target.value));
const recommended = computed(() => recommendedFor(target.value));
const currentTest = computed(() => (context.value ? usedTest(resolveTest(target.value, { ...context.value, options: draft.value.options }), context.value.expected) : null));
function setTest(test, item = target.value) {
  if (test) item.test = testSetting(test, item, contextOf(item), draft.value.options);
}
// A categorical row has no question of its own unless the order matters: its recommendation is put in when it is shown,
// unless a test was already chosen for the row.
watch(() => [step.value?.kind === 'categorical' ? target.value?.column : null, recommended.value?.test], ([column]) => {
  if (column && recommended.value && target.value.test === 'auto' && (!askOrder.value || orderAnswered.value)) setTest(recommended.value.test);
});

function moveLevel(owner, items, from, to) { owner.levels = moveItem(items.map((item) => ({ ...item })), from, to); }
const levelKey = (item) => item.value;
function setType(type) {
  Object.assign(target.value, { type, test: 'auto', wizard: undefined });
  if (type === 'categorical' && !target.value.levels?.length) target.value.levels = mergeLevelItems([], variable.value, valuesOf(variable.value));
}

// The counts of a categorical row by group, with the cells whose expected count is below 5.
const countRows = computed(() => {
  if (step.value?.kind !== 'categorical' || !row.value) return [];
  const { expected, testedColumns } = row.value;
  return model.value.rows.filter((item) => item.kind === 'level' && item.column === target.value.column && !item.missing).map((item, i) => ({
    label: item.other ? L('tableOneOther') : item.label,
    cells: groupColumns.value.map((column) => ({
      text: formatter.value.count(item.cells[column.key]),
      small: withTests.value && expected?.matrix[i]?.[testedColumns.indexOf(column.key)] < 5,
    })),
  }));
});
const barSpec = (rows) => (rows.length ? (Plot, { colors }) => ({
  marginLeft: 110,
  marginRight: 40,
  x: { label: L('tableOneWizardCounts'), grid: true, ticks: 4 },
  y: { label: null, domain: rows.map((item) => item.level) },
  marks: [Plot.barX(rows, { y: 'level', x: 'n', fill: colors.series[0] }), Plot.text(rows, { y: 'level', x: 'n', text: 'n', dx: 4, textAnchor: 'start' }), Plot.ruleX([0])],
}) : null);
const barHeight = (rows) => Math.min(320, 50 + 26 * rows.length);
const groupBars = computed(() => (step.value?.kind === 'group' ? groupItems.value.filter((item) => item.enabled).map((item) => ({ level: item.value, n: valuesOf(groupVariable.value).filter((value) => !isMissing(value) && String(value) === item.value).length })) : []));
const levelBars = computed(() => (step.value?.kind === 'categorical' ? (model.value?.rows ?? []).filter((item) => item.kind === 'level' && item.column === target.value.column && !item.missing).map((item) => ({ level: item.label ?? L('tableOneOther'), n: groupColumns.value.reduce((sum, column) => sum + item.cells[column.key].n, 0) })) : []));
const groupSpec = computed(() => barSpec(groupBars.value));
const levelSpec = computed(() => barSpec(levelBars.value));

// The cards of the current step, by name: an answer changes the names below it, so those cards come in anew.
const cards = computed(() => {
  const id = target.value?.column;
  if (step.value?.kind === 'continuous') {
    return [`shape-${id}`, ...(choice.value ? [`result-${id}-${centreAnswer(answer.value)}-${choice.value}`] : [])];
  }
  if (step.value?.kind === 'categorical') {
    return [...(askOrder.value ? [`order-${id}`] : []), ...(!askOrder.value || orderAnswered.value ? [`counts-${id}-${askOrder.value && target.value.ordered}`] : [])];
  }
  return step.value ? [step.value.kind] : [];
});
// A question still open, or one that is answered (WizardCard's colours).
const cardState = (done) => (done ? 'done' : 'open');
const card = (prefix) => cards.value.find((name) => name.startsWith(prefix + '-'));

// A new card scrolls into view, in one movement with its entrance (services/smooth-scroll.js). The focus goes with it,
// except while the arrow keys walk through the choices (each step is an answer): then Tab leads to the new card.
let arrowed = false;
function onKeydown(event) { arrowed = event.key.startsWith('Arrow'); }
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scroller = smoothScroller();
const cardList = ref(null);
onBeforeUnmount(() => scroller.stop());
// Before the cards are replaced, so that a shorter list does not make the view jump: the height is held until the end.
watch(cards, (names, before) => {
  scroller.stop();
  if (props.open && before?.length && names[0] === before[0] && cardList.value) cardList.value.style.minHeight = `${cardList.value.offsetHeight}px`;
}, { flush: 'pre' });
watch(cards, async (names, before) => {
  const release = () => { if (cardList.value) cardList.value.style.minHeight = ''; };
  const last = names.at(-1);
  if (!last || !props.open || before?.includes(last) || !before?.length) { release(); return; }
  await nextTick();
  const node = body.value?.querySelector(`[data-card="${CSS.escape(last)}"]`);
  if (!node || names.length === 1) { release(); return; }
  if (!arrowed) node.focus({ preventScroll: true });
  scroller.reveal(body.value, node, { calm: calm(), done: release });
}, { flush: 'post' });
watch(index, async () => {
  scroller.stop();
  await nextTick();
  if (body.value) { body.value.scrollTop = 0; body.value.focus({ preventScroll: true }); }
  preview.value?.querySelector('.is-current')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
});

// Rows without an answer keep their settings.
const unanswered = computed(() => rowTargets.value.filter((item) => {
  if (item.type === 'continuous') return !centreChoice(item.wizard);
  const data = headRow(item.column);
  return withTests.value && Boolean(data) && !item.ordered && !item.wizard?.order && orderMatters({ levelCount: data.levelCount, groupCount: data.groupCount, groupOrdered: draft.value.grouping.ordered });
}).length);

function apply() {
  emit('apply', draft.value);
}
</script>

<template>
  <dialog ref="element" class="table-one-wizard m-auto w-[min(72rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    aria-labelledby="table-one-wizard-title" @cancel.prevent="emit('close')">
    <div v-if="open && draft" class="table-one-wizard-frame flex h-[min(50rem,90vh)] flex-col gap-3 p-6">
      <div class="table-one-wizard-head">
        <h2 id="table-one-wizard-title" class="m-0 text-xl font-bold leading-snug">{{ L('tableOneWizardTitle') }}</h2>
        <p v-if="index === 0" class="m-0 ui-help">{{ L('tableOneWizardIntro') }}</p>
        <p v-if="steps.length" class="m-0 table-one-wizard-step" aria-live="polite">{{ L('tableOneWizardStep', { current: index + 1, total: steps.length }) }}<template v-if="variable">: {{ nameOf(variable) }}</template></p>
      </div>

      <!-- Only once something is chosen (a grouping or a row), so that the table appears with the first choice. -->
      <div v-if="skeleton && (draft.grouping.column || draft.targets.length)" ref="preview" class="table-one-wizard-preview" :aria-label="L('tableOneWizardPreview')" role="region" tabindex="0">
        <table class="result-table table-one-skeleton">
          <caption>{{ L('tableOneWizardPreview') }}</caption>
          <thead><tr><th scope="col"></th>
            <th v-for="column in skeleton.columns" :key="column.key" scope="col" :class="{ 'is-current': highlightColumn(column) }">{{ column.label }}</th>
            <th v-if="skeleton.showP" scope="col">{{ R('tableOnePValue') }}</th></tr></thead>
          <tbody>
            <tr v-for="(row, at) in skeleton.rows" :key="at" :class="['table-one-skeleton-row--' + row.kind, { 'is-current': highlightRow(row) }]">
              <th scope="row">{{ row.label }}</th>
              <td v-for="column in skeleton.columns" :key="column.key" :class="{ 'is-current': highlightColumn(column) }">{{ (column.continuousColumn ? row.across : row.pattern) ?? '' }}</td>
              <td v-if="skeleton.showP">{{ skeleton.testName(row.test) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <section v-if="step" ref="body" class="table-one-wizard-body min-h-0 flex-1 overflow-auto" tabindex="-1" :aria-label="variable ? nameOf(variable) : L('tableOneWizardTitle')" @keydown.capture="onKeydown" @pointerdown.capture="arrowed = false">
        <div ref="cardList" class="table-one-wizard-cards">
        <!-- Whether the table gets p-values: without them no test is asked about. -->
        <WizardCard v-if="step.kind === 'purpose'" name="purpose" :state="cardState(purposeAnswered)" :title="L('tableOneWizardPurposeTitle')">
          <fieldset class="table-one-wizard-question"><legend>{{ L('tableOneWizardPurposeQuestion') }}</legend>
            <label><input type="radio" name="table-one-wizard-purpose" :checked="purposeAnswered && !draft.options.showPValue" @change="setPurpose(false)"> <span>{{ L('tableOneWizardPurposeNo') }}<small>{{ L('tableOneWizardPurposeNoHelp') }}</small></span></label>
            <label><input type="radio" name="table-one-wizard-purpose" :checked="purposeAnswered && draft.options.showPValue" @change="setPurpose(true)"> <span>{{ L('tableOneWizardPurposeYes') }}<small>{{ L('tableOneWizardPurposeYesHelp') }}</small></span></label>
          </fieldset>
          <div class="table-one-wizard-question"><label><input v-model="draft.options.showSMD" type="checkbox"> <span>{{ L('tableOneWizardSmd') }}<small>{{ L('tableOneWizardSmdHelp') }}</small></span></label></div>
        </WizardCard>

        <!-- The grouping and the rows. -->
        <WizardCard v-else-if="step.kind === 'setup'" name="setup" :state="cardState(draft.targets.length)" :title="L('tableOneWizardSetupTitle')">
          <p class="m-0 ui-help">{{ L('tableOneWizardSetupHint') }}</p>
          <div class="table-one-wizard-field"><label for="table-one-wizard-grouping">{{ L('tableOneGrouping') }}</label>
            <AnalysisVariablePicker id="table-one-wizard-grouping" :model-value="!groupVariable && draft.grouping.byContinuous ? BY_CONTINUOUS : draft.grouping.column || ''" :other-choices="otherGroupings" :variables="groupingCandidates" :dataset="dataset" :locale="locale" allow-empty :empty-label="L('tableOneNoGrouping')" @update:model-value="setGrouping" /></div>
          <fieldset class="table-one-wizard-rows"><legend>{{ L('tableOneWizardSetupRows') }}</legend>
            <div class="table-one-wizard-row-actions">
              <button type="button" class="ui-button ui-button--text" @click="selectAllRows">{{ L('tableOneWizardSelectAll') }}</button>
              <button type="button" class="ui-button ui-button--text" @click="clearRows">{{ L('tableOneWizardSelectNone') }}</button>
            </div>
            <ColumnPages v-slot="{ items }" :items="rowCandidates" :locale="locale" height="18rem"><label v-for="item in items" :key="item.id"><input type="checkbox" :checked="isRow(item.id)" @change="toggleRow(item)"> {{ nameOf(item) }}
              <small>{{ L(isNumeric(item) && item.role === 'continuous' ? 'tableOneWizardKindNumber' : 'tableOneWizardKindCategory') }}, {{ L('tableOneWizardLevelCount', { count: levelCount(item) }) }}, {{ L('tableOneWizardMissingCount', { count: missingCount(item) }) }}</small></label></ColumnPages>
          </fieldset>
        </WizardCard>

        <!-- The order of the groups. -->
        <WizardCard v-else-if="step.kind === 'group'" name="group" state="done" :title="L('tableOneWizardGroupTitle', { name: nameOf(groupVariable) })">
          <template #data><div v-if="groupSpec" class="table-one-wizard-chart"><PlotFigure :spec="groupSpec" :title="nameOf(groupVariable)" :width="360" :height="barHeight(groupBars)" font-size="12px" /></div></template>
          <fieldset class="table-one-wizard-question"><legend>{{ L('tableOneWizardGroupQuestion') }}</legend>
            <label><input type="radio" name="table-one-wizard-group-ordered" :checked="draft.grouping.ordered" @change="draft.grouping.ordered = true"> {{ L('tableOneWizardYes') }}</label>
            <label><input type="radio" name="table-one-wizard-group-ordered" :checked="!draft.grouping.ordered" @change="draft.grouping.ordered = false"> {{ L('tableOneWizardNo') }}</label>
          </fieldset>
          <SortableList v-if="draft.grouping.ordered" :items="groupItems" :item-key="levelKey" :item-label="levelKey" :label="L('tableOneWizardOrder')" :locale="locale"
            list-class="table-one-wizard-order" @move="(from, to) => moveLevel(draft.grouping, groupItems, from, to)">
            <template #default="{ item }"><span>{{ item.value }}</span></template>
          </SortableList>
        </WizardCard>

        <!-- A continuous variable: how it looks and how it is shown or what is compared, then what follows from the answer. -->
        <template v-else-if="step.kind === 'continuous'">
          <WizardCard :key="card('shape')" :name="card('shape')" :state="cardState(choice)" :title="nameOf(variable)">
            <template #data>
              <WizardDataFigure :name="nameOf(variable)" :groups="groupData" :cell-text="centreText" :label="L" />
            </template>
            <div class="table-one-wizard-seen"><p v-for="line in seen" :key="line">{{ line }}</p></div>
            <fieldset class="table-one-wizard-question" data-question="centre"><legend>{{ L(comparing ? 'tableOneWizardCompareQuestion' : 'tableOneWizardShowQuestion') }}</legend>
              <p v-if="comparing" class="ui-help m-0">{{ L('tableOneWizardCompareHint') }}</p>
              <label v-for="{ centre, text, help } in centreOptions" :key="centre"><input type="radio" :name="'table-one-wizard-centre-' + variable.id" :value="centre" :checked="centreAnswer(answer) === centre" @change="answerCentre(centre)"> <span>{{ text }}<small>{{ help }}</small></span></label>
            </fieldset>
          </WizardCard>
          <WizardCard v-if="card('result')" :key="card('result')" :name="card('result')" state="done" :title="nameOf(variable) + ': ' + L('tableOneWizardResult', { summary: L(choice === 'mean' ? 'tableOneSummaryMeanSd' : 'tableOneSummaryMedianIqr') })">
            <template #data><WizardDataFigure :name="nameOf(variable)" :groups="groupData" :centres="[choice]" :cell-text="centreText" :label="L" /></template>
            <div class="table-one-wizard-result">
              <p class="table-one-wizard-reason">{{ reasonText }}</p>
              <p v-if="choice === 'mean' && stands" class="table-one-wizard-note">{{ L('tableOneWizardNoteMeanPulled') }}</p>
              <p v-if="comparing && ['welch-t', 'welch-anova'].includes(currentTest) && stands && shape.small" class="table-one-wizard-note">{{ L('tableOneWizardNoteSmallMean') }}</p>
              <p v-if="choice === 'median' && draft.options.showSMD && row?.groupCount >= 2" class="table-one-wizard-note">{{ L('tableOneWizardNoteSmd') }}</p>
              <template v-if="recommended">
                <p class="table-one-wizard-test">{{ L('tableOneWizardTestLine', { name: target.test === 'none' ? L('tableOneTestNone') : L('tableOneTest.' + currentTest) }) }}</p>
                <p v-if="currentTest === recommended.test">{{ L(recommended.reason) }}</p>
                <p v-if="currentTest === 'brunner-munzel' && shape?.smallest < 10" class="table-one-wizard-note">{{ L('tableOneWizardNoteSmallRank') }}</p>
              </template>
              <p v-else-if="!grouped" class="ui-help">{{ L('tableOneWizardNoGroupTests') }}</p>
              <details class="table-one-wizard-other"><summary>{{ L('tableOneWizardOther') }}</summary>
                <label v-if="isNumeric(variable)" class="table-one-wizard-field"><span>{{ L('tableOneType') }}</span>
                  <select :value="target.type" data-choice="type" @change="setType($event.target.value)">
                    <option value="continuous">{{ L('tableOneTypeContinuous') }}</option><option value="categorical">{{ L('tableOneTypeCategorical') }}</option>
                  </select></label>
                <TestChoices v-if="recommended" :name="'table-one-wizard-test-' + variable.id" :context="context" :current="target.test === 'none' ? 'none' : currentTest" :label="L" @choose="setTest" />
              </details>
            </div>
          </WizardCard>
        </template>

        <!-- A categorical variable: the order where it matters, then the counts and the test that suits the table. -->
        <template v-else>
          <WizardCard v-if="card('order')" :key="card('order')" :name="card('order')" :state="cardState(orderAnswered)" :title="nameOf(variable)">
            <template #data><div v-if="levelSpec" class="table-one-wizard-chart"><PlotFigure :spec="levelSpec" :title="nameOf(variable)" :width="360" :height="barHeight(levelBars)" font-size="12px" /></div></template>
            <fieldset class="table-one-wizard-question" data-question="order"><legend>{{ L('tableOneWizardOrderedQuestion') }}</legend>
              <label><input type="radio" :name="'table-one-wizard-ordered-' + variable.id" :checked="target.ordered" @change="answerOrder(true)"> {{ L('tableOneWizardYes') }}</label>
              <label><input type="radio" :name="'table-one-wizard-ordered-' + variable.id" :checked="orderAnswered && !target.ordered" @change="answerOrder(false)"> {{ L('tableOneWizardNo') }}</label>
            </fieldset>
            <SortableList v-if="target.ordered" :items="levelItems" :item-key="levelKey" :item-label="levelKey" :label="L('tableOneWizardOrder')" :locale="locale"
              list-class="table-one-wizard-order" @move="(from, to) => moveLevel(target, levelItems, from, to)">
              <template #default="{ item }"><span>{{ item.value }}</span></template>
            </SortableList>
          </WizardCard>
          <WizardCard v-if="card('counts')" :key="card('counts')" :name="card('counts')" state="done" :title="nameOf(variable) + ': ' + L('tableOneWizardResult', { summary: formatter.summaryName(target) })">
            <template #data>
              <div class="table-one-wizard-count-scroll"><table class="table-one-wizard-count-table">
                <thead><tr><td></td><th v-for="column in groupColumns" :key="column.key" scope="col">{{ columnName(column) }}</th></tr></thead>
                <tbody><tr v-for="(line, at) in countRows" :key="at"><th scope="row">{{ line.label }}</th><td v-for="(cell, i) in line.cells" :key="i">{{ cell.text }}{{ cell.small ? ' †' : '' }}</td></tr></tbody>
              </table></div>
              <p v-if="recommended && row?.expected" class="table-one-wizard-expected">{{ L(row.expected.small ? 'tableOneWizardSmallLegend' : 'tableOneWizardExpectedOk', { min: formatter.number(row.expected.min, 2) }) }}</p>
            </template>
            <div class="table-one-wizard-result">
              <template v-if="recommended">
                <p class="table-one-wizard-test">{{ L('tableOneWizardTestLine', { name: target.test === 'none' ? L('tableOneTestNone') : L('tableOneTest.' + currentTest) }) }}</p>
                <p v-if="currentTest === recommended.test">{{ L(recommended.reason) }}</p>
              </template>
              <p v-else-if="!grouped" class="ui-help">{{ L('tableOneWizardNoGroupTests') }}</p>
              <details v-if="recommended || isNumeric(variable)" class="table-one-wizard-other"><summary>{{ L('tableOneWizardOther') }}</summary>
                <label v-if="isNumeric(variable)" class="table-one-wizard-field"><span>{{ L('tableOneType') }}</span>
                  <select :value="target.type" data-choice="type" @change="setType($event.target.value)">
                    <option value="continuous">{{ L('tableOneTypeContinuous') }}</option><option value="categorical">{{ L('tableOneTypeCategorical') }}</option>
                  </select></label>
                <TestChoices v-if="recommended" :name="'table-one-wizard-test-' + variable.id" :context="context" :current="target.test === 'none' ? 'none' : currentTest" :label="L" @choose="setTest" />
              </details>
            </div>
          </WizardCard>
        </template>
        </div>
      </section>

      <div class="table-one-wizard-foot flex flex-wrap items-center justify-end gap-2">
        <p v-if="unanswered && step?.kind !== 'purpose'" class="table-one-wizard-unanswered m-0" :class="{ 'is-last': index === steps.length - 1 }" role="status">{{ L('tableOneWizardUnanswered', { count: unanswered }) }}</p>
        <button type="button" class="table-one-wizard-cancel ui-button ui-button--secondary" @click="emit('close')">{{ L('tableOneWizardCancel') }}</button>
        <button type="button" class="table-one-wizard-back ui-button ui-button--secondary" :disabled="index === 0" @click="index -= 1">{{ L('tableOneWizardBack') }}</button>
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
.table-one-wizard-body { position: relative; padding-right: 4px; }
.table-one-wizard-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; align-content: start; }
.table-one-wizard-body:focus { outline: none; }
.table-one-wizard-question { display: grid; gap: 6px; margin: 0; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--theme-bg-primary); }
/* Half on the card's colour: a ground of its own under the words. */
.table-one-wizard-question legend, .table-one-wizard-rows legend { padding: 0 6px; border-radius: 4px; background: var(--theme-bg-primary); font-weight: 700; }
.table-one-wizard-question label { display: flex; align-items: flex-start; gap: 8px; }
.table-one-wizard-question input { flex: none; margin-top: 4px; }
.table-one-wizard-question small { display: block; color: var(--theme-text-secondary); font-size: 14px; }
.table-one-wizard-seen { padding: 6px 10px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-bg-primary); border-radius: 4px; }
.table-one-wizard-seen p, .table-one-wizard-result p { margin: 0; }
.table-one-wizard-result { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.table-one-wizard-test { font-weight: 700; }
.table-one-wizard-note { color: var(--theme-text-secondary); }
.table-one-wizard-expected, .table-one-wizard-unanswered { margin: 0; font-size: 14px; }
.table-one-wizard-unanswered { flex: 1 1 14rem; color: var(--theme-text-secondary); }
.table-one-wizard-other summary { width: fit-content; cursor: pointer; color: var(--theme-text-secondary); }
.table-one-wizard-other > :not(summary) { margin-top: 8px; }
.table-one-wizard-count-scroll { overflow: auto; max-height: 260px; }
.table-one-wizard-count-table { border-collapse: collapse; font-size: 14px; }
.table-one-wizard-count-table th, .table-one-wizard-count-table td { padding: 4px 14px 4px 0; border-bottom: 1px solid var(--line); text-align: left; font-weight: 400; white-space: nowrap; }
.table-one-wizard-count-table thead th { font-weight: 700; }
/* A fixed-size figure (PlotFigure, no "…" menu) that shrinks with the card on a small screen. */
.table-one-wizard-chart :deep(.plot-figure) { max-width: 100%; height: auto !important; }
.table-one-wizard-chart :deep(.plot-figure svg) { display: block; max-width: 100%; height: auto; }
/* A fieldset is as wide as its content by default, and a select as its longest choice: both follow the dialog's width. */
.table-one-wizard-body fieldset { min-width: 0; }
.table-one-wizard-body select { width: 100%; min-width: 0; max-width: 100%; }
:deep(.table-one-wizard-order) { max-width: 24rem; }
@media (max-width: 640px), (max-height: 700px) { .table-one-wizard-frame { padding: 12px; gap: 8px; } }
/* A narrow screen: as much of a card as possible at once; the unanswered variables are counted on the last step only. */
@media (max-width: 640px) {
  .table-one-wizard-body { font-size: 14px; line-height: 1.45; }
  .table-one-wizard-question { padding: 6px 8px; }
  .table-one-wizard-question small { font-size: 13px; }
  .table-one-wizard-unanswered:not(.is-last) { display: none; }
}
/* The form of the table, scrolled on its own, the current step's place highlighted; low enough to leave a whole card in
   view under it, and only a few rows on a low or narrow screen. */
.table-one-wizard-preview { flex: 0 0 auto; max-height: 26%; overflow: auto; border: 1px solid var(--line); border-radius: 8px; }
@media (max-width: 640px), (max-height: 700px) { .table-one-wizard-preview { max-height: 5.5rem; } }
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
.table-one-wizard-rows { display: grid; gap: 4px; margin: 0; padding: 8px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--theme-bg-primary); }
.table-one-wizard-rows label { display: flex; align-items: baseline; gap: 8px; }
.table-one-wizard-rows small { color: var(--theme-text-secondary); }
.table-one-wizard-row-actions { display: flex; gap: 8px; }
</style>
