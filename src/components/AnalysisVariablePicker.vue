<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ColumnMiniDistribution from './ColumnMiniDistribution.vue';
import { createTranslator } from '../i18n/messages.js';
import { loadRStats, summarize } from '../services/rstats.js';
import { buildFrequencyTable } from '../services/frequencies.js';

const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: String, default: '' },
  variables: { type: Array, default: () => [] },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  allowEmpty: { type: Boolean, default: false },
  emptyDisabled: { type: Boolean, default: false },
  emptyLabel: { type: String, default: '' },
});
const emit = defineEmits(['update:modelValue']);
const host = ref(null);
const loaded = ref(false);
const status = ref('idle');
const numericSummary = ref(null);
const categoricalSummary = ref(null);
let requestVersion = 0;
let observer = null;

const translator = computed(() => createTranslator(props.locale));
const t = (key) => translator.value(key);
const selectedVariable = computed(() => props.variables.find((variable) => variable.id === props.modelValue) || null);
const isContinuous = computed(() => selectedVariable.value
  && ['number', 'integer'].includes(selectedVariable.value.type)
  && selectedVariable.value.role === 'continuous');
const isCategorical = computed(() => selectedVariable.value?.role !== 'id'
  && selectedVariable.value
  && (['nominal', 'ordinal'].includes(selectedVariable.value.role) || ['factor', 'text'].includes(selectedVariable.value.type)));
const values = computed(() => selectedVariable.value
  ? props.dataset.rows.map((row) => row[selectedVariable.value.name])
  : []);
const topCategories = computed(() => (categoricalSummary.value?.rows || [])
  .slice().sort((a, b) => b.count - a.count).slice(0, 3));
function formatNumber(value) {
  return value === null || value === undefined || !Number.isFinite(value)
    ? '—'
    : new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
}

async function refresh() {
  const version = ++requestVersion;
  numericSummary.value = null;
  categoricalSummary.value = null;
  if (!selectedVariable.value) {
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
watch(() => [props.modelValue, props.dataset.revision, selectedVariable.value?.name, selectedVariable.value?.type, selectedVariable.value?.role], () => {
  if (loaded.value) refresh();
});
onBeforeUnmount(() => {
  requestVersion += 1;
  observer?.disconnect();
});
</script>

<template>
  <div ref="host" class="analysis-variable-picker">
    <select :id="id" :value="modelValue" :aria-describedby="selectedVariable ? id + '-preview' : undefined"
      @change="emit('update:modelValue', $event.target.value)">
      <option v-if="allowEmpty" value="" :disabled="emptyDisabled">{{ emptyLabel || t('selectVariable') }}</option>
      <option v-for="variable in variables" :key="variable.id" :value="variable.id" :title="(variable.label || variable.name) + ' · ' + t(variable.type === 'number' ? 'numeric' : variable.type) + ' · ' + t(variable.role)">
        {{ variable.label || variable.name }} · {{ t(variable.role) }}
      </option>
    </select>
    <div v-if="selectedVariable" :id="id + '-preview'" class="analysis-variable-preview" role="note" :aria-live="status === 'loading' ? 'polite' : 'off'">
      <div class="analysis-variable-preview-heading">
        <strong>{{ selectedVariable.label || selectedVariable.name }}</strong>
        <small>{{ t(selectedVariable.type === 'number' ? 'numeric' : selectedVariable.type) }} · {{ t(selectedVariable.role) }}</small>
      </div>
      <ColumnMiniDistribution v-if="status === 'ready' && (isContinuous || isCategorical)" :values="values"
        :frequency-rows="categoricalSummary?.rows" :kind="isContinuous ? 'numeric' : 'categorical'" :locale="locale" :label="selectedVariable.label || selectedVariable.name" />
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
