<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ColumnMiniDistribution from './ColumnMiniDistribution.vue';
import { createTranslator } from '../i18n/messages.js';
import { valuesInUse } from '../services/data-definitions.js';
import { loadRStats, summarize } from '../services/rstats.js';
import { buildFrequencyTable, categoryLevels, orderFrequencyRows } from '../services/frequencies.js';

const props = defineProps({
  variable: { type: Object, required: true },
  rows: { type: Array, default: () => [] },
  datasetRevision: { type: Number, default: 0 },
  locale: { type: String, default: 'en' },
});
defineEmits(['select']);

const host = ref(null);
const loaded = ref(false);
const status = ref('idle');
const numericSummary = ref(null);
const categoricalSummary = ref(null);
let observer = null;
let requestVersion = 0;

const translate = computed(() => createTranslator(props.locale));
const t = (key) => translate.value(key);
const label = computed(() => props.variable.label || props.variable.name);
const isContinuous = computed(() => ['number', 'integer'].includes(props.variable.type) && props.variable.role === 'continuous');
const isCategorical = computed(() => props.variable.role !== 'id'
  && (['nominal', 'ordinal'].includes(props.variable.role) || ['factor', 'text'].includes(props.variable.type)));
const kind = computed(() => isContinuous.value ? 'numeric' : 'categorical');
const values = computed(() => valuesInUse(props.variable, props.rows));
// An ordered column lists its categories in order (up to 5); others the 3 most frequent.
const topCategories = computed(() => {
  const rows = categoricalSummary.value?.rows || [];
  const levels = categoryLevels(props.variable, values.value);
  return levels ? orderFrequencyRows(rows, levels).slice(0, 5) : rows.slice().sort((a, b) => b.count - a.count).slice(0, 3);
});
function formatNumber(value) {
  return value === null || value === undefined || !Number.isFinite(value)
    ? '—'
    : new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
}

async function refresh() {
  const version = ++requestVersion;
  numericSummary.value = null;
  categoricalSummary.value = null;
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
  }, { rootMargin: '180px 0px' });
  if (host.value) observer.observe(host.value);
});
watch(() => [props.datasetRevision, props.variable.name, props.variable.type, props.variable.role], () => {
  if (loaded.value) refresh();
});
onBeforeUnmount(() => {
  requestVersion += 1;
  observer?.disconnect();
});
</script>

<template>
  <button ref="host" type="button" class="column-overview-item" :class="{ 'is-loading': status === 'loading' }"
    :aria-label="label + ' · ' + t(variable.role)" @click="$emit('select', variable.id)">
    <!-- First line: the name alone (the pairs checkbox sits at its right end); second: the type with the mini chart. -->
    <span class="column-overview-heading"><strong>{{ label }}</strong></span>
    <small class="column-overview-type">{{ t(variable.type === 'number' ? 'numeric' : variable.type) }} · {{ t(variable.role) }}</small>
    <ColumnMiniDistribution v-if="status === 'ready' && (isContinuous || isCategorical)" :variable="variable" :values="values"
      :frequency-rows="categoricalSummary?.rows" :kind="kind" :locale="locale" :label="label" />
    <span v-if="status === 'loading' || status === 'idle'" class="column-overview-status">{{ t('calculating') }}</span>
    <span v-else-if="status === 'error'" class="column-overview-status">{{ t('summaryError') }}</span>
    <span v-else-if="status === 'unsupported'" class="column-overview-status">—</span>
    <span v-else-if="numericSummary" class="column-overview-metrics">
      <span>{{ t('n') }} {{ numericSummary.n }}</span>
      <span>{{ t('missing') }} {{ numericSummary.missing }}</span>
      <span>{{ t('mean') }} {{ formatNumber(numericSummary.mean) }}</span>
      <span>{{ t('sd') }} {{ formatNumber(numericSummary.sd) }}</span>
      <span>{{ t('median') }} {{ formatNumber(numericSummary.median) }}</span>
    </span>
    <span v-else-if="categoricalSummary" class="column-overview-metrics">
      <span>{{ t('n') }} {{ categoricalSummary.n }}</span>
      <span>{{ t('missing') }} {{ categoricalSummary.missing }}</span>
      <span>{{ t('unique') }} {{ categoricalSummary.rows.length }}</span>
      <span v-for="row in topCategories" :key="row.level">{{ row.level }}: {{ row.count }}</span>
    </span>
  </button>
</template>
