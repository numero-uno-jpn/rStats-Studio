<script setup>
import AppIcon from './AppIcon.vue';
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { cardStatusMessages, variableInspectorMessages } from '../i18n/app-copy.js';
import { optionText } from '../i18n/options/index.js';
import { openVariableInspector } from '../composables/useVariableInspector.js';
import { valuesInUse } from '../services/data-definitions.js';
import ColumnMiniDistribution from './ColumnMiniDistribution.vue';
import ColumnRow from './ColumnRow.vue';
import ColumnsDialog from './ColumnsDialog.vue';
import { columnPickerLabel } from '../i18n/column-picker.js';
import { useColumnPages } from '../composables/useColumnPages.js';
import { MANY_COLUMNS } from '../services/many-columns.js';
import { createTranslator } from '../i18n/messages.js';
import { loadRStats, summarize } from '../services/rstats.js';
import { buildFrequencyTable } from '../services/frequencies.js';
import { distributionKind } from '../services/mini-distribution.js';

const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: String, default: '' },
  variables: { type: Array, default: () => [] },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  allowEmpty: { type: Boolean, default: false },
  emptyDisabled: { type: Boolean, default: false },
  emptyLabel: { type: String, default: '' },
  otherChoices: { type: Array, default: () => [] }, // [{ value, label }] after the columns: choices that are not a column
  preview: { type: Boolean, default: true }, // the kind and the statistics of the chosen column below the control
  keepsOther: { type: Boolean, default: false }, // the setting keeps a column that is not (or no longer) offered: say so
  footer: { type: String, default: '' }, // a line at the end of the list: which columns are not offered
});
const emit = defineEmits(['update:modelValue']);
const host = ref(null);
const trigger = ref(null);
const listbox = ref(null);
const open = ref(false);
const activeIndex = ref(-1);
const loaded = ref(false);
const status = ref('idle');
const numericSummary = ref(null);
const categoricalSummary = ref(null);
let requestVersion = 0;
let observer = null;

const translator = computed(() => createTranslator(props.locale));
const t = (key) => translator.value(key);
const variableName = (variable) => variable.label || variable.name;
const typeLabel = (variable) => t(variable.type === 'number' ? 'numeric' : variable.type);
const valuesOf = (variable) => valuesInUse(variable, props.dataset.rows);

const selectedVariable = computed(() => props.variables.find((variable) => variable.id === props.modelValue) || null);
// A column the open Notebook card used that is not in the current data (App: analysisMissingColumns):
// kept struck through under its name at the time, not silently replaced (docs/NOTEBOOK_DATA_CHANGES.ja.md §7.1).
const missingColumns = inject('analysisMissingColumns', null);
const missingName = computed(() => (!selectedVariable.value && props.modelValue ? (other.value ? variableName(other.value) : missingColumns?.value?.get(props.modelValue) ?? null) : null));
// A column of the data that is not one of the choices: shown by its name, never as "None", as it is still the one set.
const other = computed(() => (props.keepsOther && !selectedVariable.value && props.modelValue ? (props.dataset.allVariables ?? props.dataset.variables).find((variable) => variable.id === props.modelValue) ?? null : null));
const missingNote = computed(() => {
  const words = cardStatusMessages[props.locale] || cardStatusMessages.en;
  if (!other.value) return words.columnMissing;
  return other.value.excluded ? words.reasonExcluded.replace('{name}', variableName(other.value)) : optionText(props.locale)('column.other');
});
const isContinuous = computed(() => distributionKind(selectedVariable.value) === 'numeric');
const isCategorical = computed(() => distributionKind(selectedVariable.value) === 'categorical');
const values = computed(() => selectedVariable.value ? valuesOf(selectedVariable.value) : []);
const topCategories = computed(() => (categoricalSummary.value?.rows || [])
  .slice().sort((a, b) => b.count - a.count).slice(0, 3));
// Very many columns: chosen in a dialog of their own (as in rStats-Sheets), or, in a dialog already, in the list with a
// search and a page of them at a time.
const P = computed(() => columnPickerLabel(props.locale));
const many = computed(() => props.variables.length > MANY_COLUMNS);
const inDialog = ref(false);
const choosing = ref(false);
const searchBox = ref(null);
const { words, found, shown, next: nextPage, more } = useColumnPages(() => props.variables);
const empty = computed(() => (props.allowEmpty ? [{ value: '', label: props.emptyLabel || t('selectVariable'), disabled: props.emptyDisabled, variable: null }] : []));
const dialogTitle = computed(() => (choosing.value && document.querySelector(`label[for="${CSS.escape(props.id)}"]`)?.textContent.replace('*', '').trim()) || P.value('open'));
function chooseInDialog([value]) { if (value !== props.modelValue) emit('update:modelValue', value); }
const options = computed(() => [
  ...(words.value.trim() ? [] : empty.value),
  ...shown.value.map((variable) => ({ value: variable.id, label: variableName(variable), disabled: false, variable })),
  ...(words.value.trim() ? [] : props.otherChoices.map((choice) => ({ ...choice, disabled: false, variable: null }))),
]);
const otherChoice = computed(() => props.otherChoices.find((choice) => choice.value === props.modelValue) || null);
const optionId = (index) => `${props.id}-option-${index}`;
const triggerLabel = computed(() => selectedVariable.value
  ? variableName(selectedVariable.value)
  : (otherChoice.value?.label || props.emptyLabel || t('selectVariable')));

function formatNumber(value) {
  return value === null || value === undefined || !Number.isFinite(value)
    ? '—'
    : new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
}

// ---- listbox behaviour (WAI-ARIA select-only combobox) ----
function selectedIndex() {
  return options.value.findIndex((option) => option.value === props.modelValue);
}
function moveActive(step) {
  if (step > 0 && activeIndex.value >= options.value.length - 1 - (words.value.trim() ? 0 : props.otherChoices.length) && nextPage.value > 0) more();
  const count = options.value.length;
  if (!count) return;
  let index = activeIndex.value;
  for (let tries = 0; tries < count; tries++) {
    index = Math.min(count - 1, Math.max(0, index + step));
    if (!options.value[index].disabled) break;
    if (index === 0 || index === count - 1) break;
  }
  if (!options.value[index].disabled) activeIndex.value = index;
}
function openList() {
  if (open.value) return;
  if (many.value && !inDialog.value) { choosing.value = true; return; }
  words.value = '';
  open.value = true;
  if (many.value) nextTick(() => searchBox.value?.focus());
  const current = selectedIndex();
  activeIndex.value = current >= 0 ? current : options.value.findIndex((option) => !option.disabled);
}
function closeList({ focus = false } = {}) {
  open.value = false;
  if (focus) trigger.value?.focus();
}
function choose(option) {
  if (!option || option.disabled) return;
  if (option.value !== props.modelValue) emit('update:modelValue', option.value);
  closeList({ focus: true });
}
// Column details (components/VariableInspectorDialog.vue) of a candidate: the small button next to its mini
// distribution, or "i" on the active candidate while the list is open.
const inspectorCopy = computed(() => variableInspectorMessages[props.locale] || variableInspectorMessages.en);
function inspect(option) {
  if (!option?.variable) return;
  closeList();
  openVariableInspector(option.variable.id);
}
// In the search, letters, the space and Home/End belong to the text.
function onSearchKeydown(event) {
  if (['ArrowDown', 'ArrowUp', 'Enter', 'Escape', 'Tab'].includes(event.key) && !event.isComposing) onTriggerKeydown(event);
  if (event.key === 'Escape') trigger.value?.focus();
}
watch(words, () => { if (open.value) activeIndex.value = options.value.findIndex((option) => !option.disabled); });
function onTriggerKeydown(event) {
  const key = event.key;
  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
      event.preventDefault();
      openList();
    }
    return;
  }
  if (key === 'ArrowDown') { event.preventDefault(); moveActive(1); }
  else if (key === 'ArrowUp') { event.preventDefault(); moveActive(-1); }
  else if (key === 'Home') { event.preventDefault(); activeIndex.value = options.value.findIndex((option) => !option.disabled); }
  else if (key === 'End') { event.preventDefault(); activeIndex.value = options.value.map((option) => !option.disabled).lastIndexOf(true); }
  else if (key === 'Enter' || key === ' ') { event.preventDefault(); choose(options.value[activeIndex.value]); }
  else if (key === 'Escape') { event.preventDefault(); closeList(); }
  else if (key === 'i' || key === 'I') { event.preventDefault(); inspect(options.value[activeIndex.value]); }
  else if (key === 'Tab') closeList();
}
function onDocumentPointerDown(event) {
  if (open.value && !host.value?.contains(event.target)) closeList();
}
watch(activeIndex, async (index) => {
  if (!open.value || index < 0) return;
  await nextTick();
  listbox.value?.querySelector('#' + CSS.escape(optionId(index)))?.scrollIntoView({ block: 'nearest' });
});

// ---- selected-variable preview (summary under the control) ----
async function refresh() {
  const version = ++requestVersion;
  numericSummary.value = null;
  categoricalSummary.value = null;
  if (!selectedVariable.value || !props.preview) {
    status.value = 'idle';
    return;
  }
  if (!isContinuous.value && !isCategorical.value) {
    status.value = 'unsupported';
    return;
  }
  status.value = 'loading';
  try {
    const api = await loadRStats();
    if (version !== requestVersion) return;
    if (isContinuous.value) numericSummary.value = summarize(values.value, api.core);
    else categoricalSummary.value = buildFrequencyTable(values.value, api.core.table);
    status.value = 'ready';
  } catch {
    if (version !== requestVersion) return;
    status.value = 'error';
  }
}
function activate() {
  if (loaded.value) return;
  loaded.value = true;
  refresh();
}
onMounted(() => {
  inDialog.value = Boolean(host.value?.closest('dialog, [role="dialog"]'));
  document.addEventListener('pointerdown', onDocumentPointerDown);
  if (typeof IntersectionObserver === 'undefined') {
    activate();
    return;
  }
  observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      activate();
      observer?.disconnect();
      observer = null;
    }
  }, { rootMargin: '120px 0px' });
  if (host.value) observer.observe(host.value);
});
// The rows too: another version of the same data can have the same count of changes.
watch(() => [props.modelValue, props.dataset.rows, props.dataset.revision, selectedVariable.value?.name, selectedVariable.value?.type, selectedVariable.value?.role], () => {
  if (loaded.value) refresh();
});
onBeforeUnmount(() => {
  requestVersion += 1;
  observer?.disconnect();
  document.removeEventListener('pointerdown', onDocumentPointerDown);
});
</script>

<template>
  <div ref="host" class="analysis-variable-picker">
    <div class="variable-combobox">
      <button :id="id" ref="trigger" type="button" class="variable-combobox-trigger" :role="many ? undefined : 'combobox'"
        :aria-haspopup="many && !inDialog ? 'dialog' : 'listbox'" :aria-expanded="many && !inDialog ? undefined : open ? 'true' : 'false'" :aria-controls="many && !inDialog ? undefined : id + '-listbox'"
        :aria-activedescendant="open && activeIndex >= 0 ? optionId(activeIndex) : undefined"
        :aria-describedby="selectedVariable && preview ? id + '-preview' : missingName ? id + '-missing' : undefined" :data-value="modelValue"
        @click="open ? closeList() : openList()" @keydown="onTriggerKeydown">
        <component :is="other && !other.excluded ? 'span' : 's'" v-if="missingName" class="variable-combobox-name variable-missing-name">{{ missingName }}</component>
        <span v-else class="variable-combobox-name" :class="{ 'is-placeholder': !selectedVariable && !otherChoice }">{{ triggerLabel }}</span>
        <span class="variable-combobox-caret"><AppIcon name="open" /></span>
      </button>
      <div v-if="open" :class="{ 'variable-combobox-panel': many }">
      <input v-if="many" ref="searchBox" v-model="words" type="search" class="ui-input" role="combobox" aria-expanded="true" autocomplete="off" :aria-controls="id + '-listbox'" :aria-label="P('filter')" :placeholder="P('filter')"
        :aria-activedescendant="activeIndex >= 0 ? optionId(activeIndex) : undefined" @keydown="onSearchKeydown">
      <ul :id="id + '-listbox'" ref="listbox" class="variable-combobox-list" role="listbox"
        :aria-label="triggerLabel" tabindex="-1">
        <li v-for="(option, index) in options" :id="optionId(index)" :key="option.value || '__empty'" role="option"
          class="variable-combobox-option" :class="{ 'is-active': index === activeIndex }"
          :aria-selected="option.value === modelValue ? 'true' : 'false'" :aria-disabled="option.disabled ? 'true' : undefined"
          :data-value="option.value" @pointerdown.prevent @click="$event.target.closest('.variable-combobox-inspect') || choose(option)" @pointermove="activeIndex = option.disabled ? activeIndex : index">
          <ColumnRow v-if="option.variable" :variable="option.variable" :dataset="dataset" :locale="locale" tag="span" :active="index === activeIndex" @inspect="closeList()" />
          <span v-else class="variable-combobox-option-name">{{ option.label }}</span>
        </li>
        <li v-if="many && !found.length" role="presentation" class="variable-combobox-footer">{{ P('noMatch') }}</li>
        <li v-if="nextPage > 0" role="presentation"><button type="button" class="ui-button ui-button--text" @click="more">{{ P('more', { n: nextPage }) }}</button></li>
        <li v-if="footer" role="presentation" class="variable-combobox-footer">{{ footer }}</li>
      </ul>
      </div>
      <ColumnsDialog v-if="choosing" :title="dialogTitle" :hint="footer" :variables="variables" :dataset="dataset" :locale="locale" :chosen="modelValue ? [modelValue] : []"
        :others="[...empty.filter(({ disabled }) => !disabled), ...otherChoices]" @apply="chooseInDialog" @close="choosing = false" />
    </div>
    <p v-if="missingName" :id="id + '-missing'" class="analysis-variable-missing" role="note">{{ missingNote }}</p>
    <div v-if="selectedVariable && preview" :id="id + '-preview'" class="analysis-variable-preview" role="note" :aria-live="status === 'loading' ? 'polite' : 'off'">
      <div class="analysis-variable-preview-heading">
        <small>{{ typeLabel(selectedVariable) }} · {{ t(selectedVariable.role) }}</small>
      </div>
      <ColumnMiniDistribution v-if="status === 'ready' && (isContinuous || isCategorical)" :variable="selectedVariable" :values="values"
        :frequency-rows="categoricalSummary?.rows" :kind="isContinuous ? 'numeric' : 'categorical'" :locale="locale" :label="variableName(selectedVariable)" />
      <button type="button" class="variable-combobox-inspect variable-preview-inspect" :aria-label="inspectorCopy.openFor.replace('{name}', variableName(selectedVariable))"
        :title="inspectorCopy.openFor.replace('{name}', variableName(selectedVariable))" @click="openVariableInspector(selectedVariable.id)">ⓘ</button>
      <span v-if="status === 'loading'" class="analysis-variable-preview-status">{{ t('calculating') }}</span>
      <span v-else-if="status === 'error'" class="analysis-variable-preview-status">{{ t('summaryError') }}</span>
      <span v-else-if="status === 'unsupported'" class="analysis-variable-preview-status">—</span>
      <span v-else-if="numericSummary" class="analysis-variable-preview-metrics">
        <span>{{ t('n') }} {{ numericSummary.n }}</span>
        <span>{{ t('missing') }} {{ numericSummary.missing }}</span>
        <span>{{ t('mean') }} {{ formatNumber(numericSummary.mean) }}</span>
        <span>{{ t('sd') }} {{ formatNumber(numericSummary.sd) }}</span>
        <span>{{ t('median') }} {{ formatNumber(numericSummary.median) }}</span>
      </span>
      <span v-else-if="categoricalSummary" class="analysis-variable-preview-metrics">
        <span>{{ t('n') }} {{ categoricalSummary.n }}</span>
        <span>{{ t('missing') }} {{ categoricalSummary.missing }}</span>
        <span>{{ t('unique') }} {{ categoricalSummary.rows.length }}</span>
        <span v-for="row in topCategories" :key="row.level">{{ row.level }}: {{ row.count }}</span>
      </span>
    </div>
  </div>
</template>
