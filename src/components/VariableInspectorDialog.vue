<script setup>
import { useColumnPages } from '../composables/useColumnPages.js';
import { columnPickerLabel } from '../i18n/column-picker.js';
import AppIcon from './AppIcon.vue';
// Column details: everything about one column of the data in one dialog (the distribution and summary, the
// values worth a look, the definition and settings, where the data came from), opened from every place a
// column appears (composables/useVariableInspector.js). Changes go through App's data editing (Undo works).
// Switching the column or choosing a value asks App to show it in the worksheet ('reveal').
import { computed, nextTick, ref, watch } from 'vue';
import VariableDistributionCharts from './VariableDistributionCharts.vue';
import VariableDefinitionsEditor from './VariableDefinitionsEditor.vue';
import { provenanceLabelMessages, variableInspectorMessages } from '../i18n/app-copy.js';
import { originText, transformText } from '../i18n/data-transform.js';
import { reshapeText } from '../i18n/data-reshape.js';
import { resultColumnText } from '../i18n/result-columns.js';
import { isComputed, isLive, isResultColumn } from '../services/transforms/derived-columns.js';
import { createTranslator } from '../i18n/messages.js';
import { useColumnSummary } from '../composables/useColumnSummary.js';
import { returnFocus } from '../composables/useVariableInspector.js';
import { loadRStatsArea } from '../services/rstats-areas.js';
import { notableValues } from '../services/notable-values.js';
import { formatPValue } from '../services/statistical-format.js';
import { categoryLevels, orderFrequencyRows } from '../services/frequencies.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  dataset: { type: Object, required: true },
  variableId: { type: String, default: null },
  locale: { type: String, default: 'en' },
  // For a column made from a result: { state, record, circle } (analyses/result-columns.js).
  resultState: { type: Object, default: null },
  // (type, columnId) → what does not fit when the type could not be changed (composables/useDatasetEditing.js).
  changeType: { type: Function, required: true },
});
const emit = defineEmits(['close', 'select', 'reveal', 'rename', 'make-numbers', 'set-role', 'update-definition', 'set-excluded', 'edit-transform', 'fix-transform', 'open-record', 'update-result']);
const copy = computed(() => variableInspectorMessages[props.locale] || variableInspectorMessages.en);
const T = computed(() => transformText(props.locale));
const R = computed(() => resultColumnText(props.locale));
const provenance = computed(() => provenanceLabelMessages[props.locale] || provenanceLabelMessages.en || {});
const t = computed(() => createTranslator(props.locale));
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

const datasetRef = computed(() => props.dataset);
const variable = computed(() => props.dataset.variables.find((item) => item.id === props.variableId) ?? null);
const variableIdRef = computed(() => props.variableId);
const name = (item) => item.label || item.name;
// Why the type was not changed: said at the list, which shows the type of the column again.
const typeProblem = ref(null);
watch([() => props.open, variable], () => { typeProblem.value = null; });
function onTypeChange(event) {
  typeProblem.value = props.changeType(event.target.value, variable.value.id) ?? null;
  event.target.value = variable.value.type;
}
const typeProblemText = computed(() => {
  const { integer, count, examples } = typeProblem.value ?? { examples: [] };
  return reshapeText(props.locale)(integer ? 'typeNotInteger' : 'typeNotNumber', {
    n: (count ?? 0).toLocaleString(props.locale), examples: examples.slice(0, 3).join(', ') + (examples.length > 3 ? ', …' : ''),
  });
});
const isNumeric = computed(() => ['number', 'integer'].includes(variable.value?.type));
const isContinuous = computed(() => isNumeric.value && variable.value?.role === 'continuous');
const values = computed(() => (variable.value ? props.dataset.rows.map((row) => row[variable.value.name]) : []));

// The summary of the whole column (not of a selected range of the worksheet).
const { selectedSummary: summary, selectedNormality: normality, selectedFrequencySummary: frequencies, summaryStatus, refreshSelectedSummary } = useColumnSummary({
  dataset: datasetRef, selectedVariable: variable, selectedVariableId: variableIdRef,
});
// Category counts in the column's order (a defined order, or an ordinal column's), else as counted.
const orderedFrequencies = computed(() => {
  if (!frequencies.value) return null;
  const levels = categoryLevels(variable.value, values.value);
  return levels ? orderFrequencyRows(frequencies.value.rows, levels) : frequencies.value.rows;
});
const STAT_KEYS = ['n', 'missing', 'invalid', 'mean', 'sd', 'variance', 'median', 'min', 'q1', 'q3', 'max', 'iqr', 'mad', 'skewness', 'kurtosis', 'outlierCount'];
const formatPercent = (count, total) => (total ? new Intl.NumberFormat(props.locale, { style: 'percent', maximumFractionDigits: 1 }).format(count / total) : '—');
const formatNumber = (value) => (Number.isFinite(value) ? new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }).format(value) : '—');

// Values worth a look (outliers from rStats.js boxplotStats).
const notable = ref(null);
let notableRequest = 0;
// The row of a value chosen in "values worth a look": shown in the dialog (not behind it); "Show in the
// worksheet" closes the dialog and selects the cell.
const chosenRow = ref(null);
const chosenRowValues = computed(() => {
  const row = chosenRow.value && props.dataset.rows.find((item) => item.__rowId === chosenRow.value.rowId);
  return row ? props.dataset.variables.map((item) => ({ id: item.id, name: name(item), value: row[item.name] })) : [];
});
function showInWorksheet() {
  const chosen = chosenRow.value;
  emit('close');
  if (chosen) emit('reveal', { variableId: variable.value?.id, rowId: chosen.rowId });
}
async function refreshNotable() {
  const request = ++notableRequest;
  chosenRow.value = null;
  if (!variable.value) { notable.value = null; return; }
  let boxplotStats = null;
  if (isNumeric.value) {
    try { boxplotStats = (await loadRStatsArea('descriptive')).boxplotStats; } catch { /* listed without outliers */ }
  }
  if (request === notableRequest) notable.value = notableValues(variable.value, props.dataset.rows, boxplotStats);
}
const notableGroups = computed(() => {
  const found = notable.value;
  if (!found) return [];
  return [
    { id: 'missing', label: copy.value.missingCells, items: found.missing, total: found.missingCount },
    ...(isNumeric.value ? [
      { id: 'min', label: copy.value.minimum, items: found.min, total: found.minCount },
      { id: 'max', label: copy.value.maximum, items: found.max, total: found.maxCount },
      { id: 'outliers', label: copy.value.outliers, items: found.outliers, total: found.outlierCount },
    ] : []),
  ];
});
const shownValue = (value) => (value === null || value === undefined || value === '' ? 'NA' : String(value));

// Where the data came from (import).
const importAnnotations = computed(() => {
  const id = variable.value?.id;
  if (!id) return [];
  return props.dataset.rows.flatMap((row) => {
    const metadata = row.__importMeta?.[id];
    return metadata ? [{ row: row.__sourceRowName ?? row.__rowId, metadata }] : [];
  });
});
const originalMissingTags = computed(() => {
  const tags = variable.value?.source?.originalMissingTags;
  return Array.isArray(tags) ? [...new Set(tags.filter((tag) => tag !== null && tag !== undefined && tag !== ''))].slice(0, 30) : [];
});
const rowNames = computed(() => props.dataset.rows.filter((row) => row.__sourceRowName !== undefined));
const hasProvenance = computed(() => Boolean(variable.value?.source || importAnnotations.value.length || rowNames.value.length));

// Other columns: previous / next, or chosen from the list (filtered by name).
const index = computed(() => props.dataset.variables.findIndex((item) => item.id === props.variableId));
const { words: columnQuery, shown, next: nextPage, more } = useColumnPages(() => props.dataset.variables);
// Far down in a long list, the open column comes first.
const listedColumns = computed(() => (columnQuery.value.trim() || !variable.value || shown.value.includes(variable.value) ? shown.value : [variable.value, ...shown.value]));
function step(delta) {
  const next = props.dataset.variables[index.value + delta];
  if (next) emit('select', next.id);
}

watch(() => [props.open, props.variableId, props.dataset.revision], ([, id], [, before]) => {
  if (id !== before) notable.value = null; // those of the column shown before
  if (!props.open) return;
  if (!variable.value) { emit('close'); return; }
  void refreshSelectedSummary();
  void refreshNotable();
});

const element = ref(null);
const heading = ref(null);
let opener = null;
watch(() => props.open, async (open) => {
  if (open) {
    opener = document.activeElement;
    columnQuery.value = '';
    await nextTick();
    if (!element.value?.open) element.value?.showModal();
    heading.value?.focus();
  } else if (element.value?.open) {
    returnFocus(() => {
      element.value.close();
      if (opener?.isConnected) opener.focus();
    });
    opener = null;
  }
}, { immediate: true });
function onNameChange(event) {
  emit('rename', event.target.value);
  event.target.value = variable.value?.name ?? '';
}
</script>

<template>
  <dialog ref="element" class="variable-inspector w-[min(64rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg"
    :aria-labelledby="'variable-inspector-title'" @cancel.prevent="emit('close')">
    <div v-if="variable" class="variable-inspector-body">
      <header class="variable-inspector-header">
        <div>
          <span class="eyebrow">{{ copy.title }}</span>
          <h2 id="variable-inspector-title" ref="heading" tabindex="-1">{{ name(variable) }}</h2>
          <p class="variable-inspector-meta"><code>{{ variable.name }}</code> · {{ t(variable.type === 'number' ? 'numeric' : variable.type) }} · {{ t(variable.role) }}<span v-if="variable.excluded"> · {{ copy.excludedNote }}</span></p>
        </div>
        <div class="variable-inspector-nav">
          <button type="button" class="ui-button ui-button--secondary" :disabled="index <= 0" @click="step(-1)"><AppIcon name="previous" /> {{ copy.previous }}</button>
          <button type="button" class="ui-button ui-button--secondary" :disabled="index >= dataset.variables.length - 1" @click="step(1)">{{ copy.next }} <AppIcon name="next" /></button>
          <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ copy.close }}</button>
        </div>
      </header>

      <div class="variable-inspector-layout">
        <nav class="variable-inspector-columns" :aria-label="copy.columns">
          <input v-model="columnQuery" type="search" class="ui-input" :placeholder="columnPickerLabel(locale)('filter')" :aria-label="columnPickerLabel(locale)('filter')">
          <ul>
            <li v-for="item in listedColumns" :key="item.id">
              <button type="button" :aria-current="item.id === variable.id ? 'true' : undefined" :class="{ excluded: item.excluded }" @click="emit('select', item.id)">{{ name(item) }}</button>
            </li>
            <li v-if="nextPage > 0"><button type="button" class="variable-inspector-more" @click="more">{{ columnPickerLabel(locale)('more', { n: nextPage }) }}</button></li>
          </ul>
        </nav>

        <div class="variable-inspector-sections">
          <section class="variable-inspector-section" aria-labelledby="variable-inspector-summary">
            <h3 id="variable-inspector-summary">{{ copy.distribution }}</h3>
            <VariableDistributionCharts v-if="variable.role !== 'id'" :values="values" :label="name(variable)" :continuous="isContinuous"
              :frequencies="orderedFrequencies" :ordered="variable.role === 'ordinal'" :locale="locale" />
            <p v-if="summaryStatus === 'loading'" class="form-hint">{{ t('calculating') }}</p>
            <p v-else-if="summaryStatus === 'error'" class="form-hint">{{ t('summaryError') }}</p>
            <div v-if="summary" class="worksheet-stat-grid">
              <div v-for="key in STAT_KEYS" :key="key"><span>{{ key === 'variance' ? copy.variance : t(key) }}</span><strong>{{ ['n', 'missing', 'invalid'].includes(key) ? summary[key] : formatNumber(summary[key]) }}</strong></div>
            </div>
            <div v-if="normality" class="worksheet-normality">
              <strong>{{ t('normalitySuiteTitle') }}</strong>
              <div class="normality-test-grid">
                <div v-for="item in normality.tests" :key="item.id">
                  <span>{{ t(item.labelKey) }}</span>
                  <span v-if="item.available">{{ item.result.statisticName }} = {{ formatNumber(item.result.statistic) }} · {{ t('p') }} = {{ formatPValue(item.result.pValue, locale) }}<small v-if="item.result.warnings?.length">{{ t('normalityApproximationWarning') }}</small></span>
                  <span v-else>{{ t(item.reason === 'constant' ? 'normalityConstant' : 'normalityTestSampleSize') }}</span>
                </div>
              </div>
              <p class="form-hint">{{ t('normalitySuiteHint') }}</p>
            </div>
            <table v-if="frequencies" class="result-table variable-inspector-frequencies">
              <caption>{{ copy.categoryCounts }}</caption>
              <thead><tr><th>{{ t('category') }}</th><th>{{ t('count') }}</th><th>{{ t('percent') }}</th></tr></thead>
              <tbody>
                <tr v-for="row in orderedFrequencies" :key="row.level"><td>{{ row.level }}</td><td>{{ row.count }}</td><td>{{ formatPercent(row.count, frequencies.n) }}</td></tr>
                <tr><td>{{ t('missing') }}</td><td>{{ frequencies.missing }}</td><td></td></tr>
              </tbody>
            </table>
          </section>

          <section class="variable-inspector-section" aria-labelledby="variable-inspector-notable">
            <h3 id="variable-inspector-notable">{{ copy.notable }}</h3>
            <p class="form-hint">{{ copy.notableHint }}</p>
            <div v-for="group in notableGroups" :key="group.id" class="variable-inspector-notable" :data-kind="group.id">
              <h4>{{ group.label }} <span>({{ group.total }})</span></h4>
              <p v-if="!group.items.length" class="form-hint">{{ copy.none }}</p>
              <ul v-else>
                <li v-for="item in group.items" :key="group.id + item.rowId">
                  <button type="button" class="variable-inspector-cell" :aria-pressed="chosenRow?.rowId === item.rowId ? 'true' : 'false'"
                    @click="chosenRow = { rowId: item.rowId, index: item.index }">{{ copy.row }} {{ item.index + 1 }}: {{ shownValue(item.value) }}</button>
                </li>
                <li v-if="group.total > group.items.length" class="variable-inspector-more">{{ fill(copy.more, { count: group.total - group.items.length }) }}</li>
              </ul>
            </div>
            <div v-if="chosenRow && chosenRowValues.length" class="variable-inspector-row">
              <h4>{{ copy.row }} {{ chosenRow.index + 1 }}</h4>
              <table class="result-table">
                <tbody>
                  <tr v-for="cell in chosenRowValues" :key="cell.id" :class="{ 'is-current': cell.id === variable.id }"><th scope="row">{{ cell.name }}</th><td>{{ shownValue(cell.value) }}</td></tr>
                </tbody>
              </table>
              <button type="button" class="ui-button ui-button--secondary variable-inspector-show" @click="showInWorksheet">{{ copy.showInWorksheet }}</button>
            </div>
          </section>

          <section class="variable-inspector-section" aria-labelledby="variable-inspector-definition">
            <h3 id="variable-inspector-definition">{{ copy.definition }}</h3>
            <p v-if="variable.label" class="variable-label">{{ t('label') }}: {{ variable.label }}</p>
            <div v-if="variable.derivedFrom" class="variable-inspector-origin">
              <p><strong>{{ T('origin') }}</strong> <code>{{ originText(locale, variable, dataset.variables) }}</code></p>
              <template v-if="isResultColumn(variable)">
                <p class="form-hint">{{ R('fromResult') }}</p>
                <p v-if="resultState" class="variable-inspector-result-state" :data-state="resultState.state" role="status">{{ R(resultState.circle && resultState.state === 'differs' ? 'circle' : 'state.' + resultState.state) }}</p>
                <div v-if="resultState?.record">
                  <button type="button" class="ui-button ui-button--secondary" @click="emit('open-record', resultState.record)">{{ R('openRecord') }}</button>
                  <button v-if="resultState.state === 'differs' && !resultState.circle" type="button" class="ui-button ui-button--secondary" @click="emit('update-result', variable.id)">{{ R('update') }}</button>
                </div>
              </template>
              <p v-else class="form-hint">{{ T(isLive(variable) ? 'followsSources' : 'originFixed') }}</p>
              <div v-if="isLive(variable)">
                <button type="button" class="ui-button ui-button--secondary" @click="emit('edit-transform', variable.id)">{{ T('menu.edit') }}</button>
                <button type="button" class="ui-button ui-button--secondary" @click="emit('fix-transform', variable.id)">{{ T('menu.fix') }}</button>
              </div>
            </div>
            <div class="variable-inspector-fields">
              <label class="inspector-control"><span>{{ t('variableName') }}</span><input class="inspector-input" :value="variable.name" @change="onNameChange"></label>
              <label class="inspector-control"><span>{{ t('type') }}</span>
                <select :value="variable.type" :disabled="isComputed(variable)" :aria-describedby="typeProblem ? 'variable-type-problem' : undefined" @change="onTypeChange"><option value="number">{{ t('numeric') }}</option><option value="integer">{{ t('integer') }}</option><option value="factor">{{ t('factor') }}</option><option value="text">{{ t('text') }}</option></select>
              </label>
              <div v-if="typeProblem" class="variable-type-problem">
                <p id="variable-type-problem" role="alert">{{ typeProblemText }}</p>
                <button v-if="typeProblem.readable" type="button" class="ui-button ui-button--secondary" @click="emit('make-numbers', variable.id)">{{ reshapeText(locale)('typeMakeNumbers') }}</button>
              </div>
              <label class="inspector-control"><span>{{ t('role') }}</span>
                <select :value="variable.role" @change="emit('set-role', $event.target.value)"><option value="id">{{ t('id') }}</option><option value="nominal">{{ t('nominal') }}</option><option value="ordinal">{{ t('ordinal') }}</option><option value="continuous" :disabled="!isNumeric">{{ t('continuous') }}</option></select>
              </label>
            </div>
            <VariableDefinitionsEditor :key="variable.id" :variable="variable" :rows="dataset.rows" :locale="locale" @update="emit('update-definition', $event)" />
            <label class="checkbox-field"><input type="checkbox" :checked="Boolean(variable.excluded)" @change="emit('set-excluded', $event.target.checked)"> {{ copy.exclude }}</label>
          </section>

          <section v-if="hasProvenance" class="variable-inspector-section import-provenance" aria-labelledby="variable-inspector-provenance">
            <h3 id="variable-inspector-provenance">{{ provenance.title }}</h3>
            <dl v-if="variable.source" class="provenance-fields">
              <template v-if="variable.sourceName"><dt>{{ provenance.sourceName }}</dt><dd>{{ variable.sourceName }}</dd></template>
              <template v-if="variable.source.type"><dt>{{ provenance.sourceType }}</dt><dd>{{ variable.source.type }}</dd></template>
              <template v-if="variable.source.format"><dt>{{ provenance.format }}</dt><dd>{{ variable.source.format }}</dd></template>
              <template v-if="variable.source.valueLabels"><dt>{{ provenance.valueLabels }}</dt><dd><pre>{{ JSON.stringify(variable.source.valueLabels, null, 2) }}</pre><p class="provenance-more">{{ provenance.valueLabelsNote }}</p></dd></template>
            </dl>
            <section v-if="originalMissingTags.length"><h4>{{ provenance.missingTags }}</h4><ul><li v-for="tag in originalMissingTags" :key="String(tag)">{{ tag }}</li></ul></section>
            <section v-if="importAnnotations.length"><h4>{{ provenance.cellNotes }}</h4><ul><li v-for="(item, number) in importAnnotations.slice(0, 20)" :key="number">{{ provenance.row }} {{ item.row }}: <code>{{ JSON.stringify(item.metadata) }}</code></li></ul><p v-if="importAnnotations.length > 20" class="provenance-more">{{ provenance.more }} ({{ importAnnotations.length - 20 }})</p></section>
            <section v-if="rowNames.length"><h4>{{ provenance.rowNames }}</h4><ul><li v-for="(row, number) in rowNames.slice(0, 20)" :key="row.__rowId">{{ number + 1 }}. {{ row.__sourceRowName }}</li></ul><p v-if="rowNames.length > 20" class="provenance-more">+{{ rowNames.length - 20 }}</p></section>
          </section>
        </div>
      </div>
    </div>
  </dialog>
</template>
