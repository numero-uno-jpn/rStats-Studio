<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  plotData: { type: Object, required: true },
  tableData: { type: Object, default: null },
  fit: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  fun: { type: String, default: 'surv' },
  titleKey: { type: String, default: 'survivalCurve' },
  xLabelKey: { type: String, default: '' },
  yLabelKey: { type: String, default: '' },
  summaryTitleKey: { type: String, default: 'survivalSummary' },
  summaryLabelKey: { type: String, default: 'stratum' },
  showCensorHint: { type: Boolean, default: true },
  confLevel: { type: Number, default: null },
  showRiskTable: { type: Boolean, default: true },
  showSummaryCounts: { type: Boolean, default: true },
  showSummaryTable: { type: Boolean, default: true },
  showConfidenceBand: { type: Boolean, default: true },
});
const host = ref(null);
let plotModule = null;
let renderVersion = 0;
const t = computed(() => createTranslator(props.locale));
const groups = computed(() => props.plotData.meta?.groups || [...new Set(props.plotData.layers.steps.map((row) => row.group))]);
const riskTimes = computed(() => [...new Set(props.plotData.layers.riskTable.map((row) => row.x))]);
const riskRows = computed(() => groups.value.map((group) => ({ group, values: riskTimes.value.map((time) => riskValue(group, time)) })));
const detailedRows = computed(() => Array.isArray(props.tableData?.layers?.rows) ? props.tableData.layers.rows : []);
const hasRestrictedMean = computed(() => Array.isArray(props.fit.rmean) && props.fit.rmean.some(Number.isFinite));
const summaryRows = computed(() => (props.fit.medianRows || []).map((stratum, index) => ({
  stratum,
  records: props.fit.records?.[index] ?? '—',
  events: props.fit.events?.[index] ?? '—',
  median: props.fit.median?.[index]?.[0],
  lower: props.fit.median?.[index]?.[1],
  upper: props.fit.median?.[index]?.[2],
  restrictedMean: props.fit.rmean?.[index],
})));
const numberFormat = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }));
function fmt(value) { return Number.isFinite(value) ? numberFormat.value.format(value) : '—'; }

function riskValue(group, time) {
  return props.plotData.layers.riskTable.find((row) => row.group === group && row.x === time)?.nRisk ?? '—';
}
function formatTime(value) {
  return new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
}
async function render() {
  const version = ++renderVersion;
  if (!host.value) return;
  try {
    if (!plotModule) plotModule = await import('@observablehq/plot');
    if (version !== renderVersion || !host.value) return;
    const Plot = plotModule;
    const layers = props.plotData.layers;
    const marks = [];
    if (props.showConfidenceBand && props.fun !== 'cumhaz') {
      marks.push(Plot.areaY(layers.steps, { x: 'x', y1: 'ymin', y2: 'ymax', z: 'group', fill: 'group', fillOpacity: 0.14, curve: 'step-after' }));
    }
    marks.push(
      Plot.line(layers.steps, { x: 'x', y: 'y', stroke: 'group', curve: 'step-after' }),
      Plot.dot(layers.censor || [], { x: 'x', y: 'y', stroke: 'group', symbol: 'cross', title: (d) => d.group + ': ' + d.n + ' censored' }),
    );
    const svg = Plot.plot({
      width: Math.max(280, Math.floor(host.value.clientWidth || 720)),
      height: 360,
      marginLeft: 64,
      marginBottom: 52,
      grid: true,
      x: { label: props.xLabelKey ? t.value(props.xLabelKey) : props.plotData.meta.xLabel },
      y: { label: props.yLabelKey ? t.value(props.yLabelKey) : props.plotData.meta.yLabel, ...(props.fun === 'surv' || props.fun === 'event' ? { domain: [0, 1] } : {}) },
      color: { legend: groups.value.length > 1 },
      marks,
    });
    const chartSvg = svg.matches?.('svg') ? svg : svg.querySelectorAll?.('svg')?.item((svg.querySelectorAll('svg').length || 1) - 1);
    chartSvg?.setAttribute('role', 'img');
    chartSvg?.setAttribute('aria-label', t.value('survivalCurve'));
    host.value.replaceChildren(svg);
    host.value.dataset.rendered = 'true';
    delete host.value.dataset.renderError;
  } catch (error) {
    if (version === renderVersion && host.value) {
      host.value.dataset.renderError = error.message || String(error);
      host.value.textContent = error.message || String(error);
    }
  }
}
function handleResize() { render(); }
onMounted(() => { render(); window.addEventListener('resize', handleResize); });
watch(() => [props.plotData, props.locale, props.fun], render);
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); renderVersion += 1; });
</script>

<template>
  <section class="survival-plot" aria-labelledby="survival-plot-title">
    <div class="survival-plot-heading">
      <h3 id="survival-plot-title">{{ t(titleKey) }}</h3>
      <span v-if="showCensorHint">{{ t('censorMarksHint') }}</span>
    </div>
    <div ref="host" class="survival-plot-host"></div>
    <section v-if="showSummaryTable" class="survival-summary-section" aria-labelledby="survival-summary-title">
      <h4 id="survival-summary-title">{{ t(summaryTitleKey) }}</h4>
      <div class="survival-summary-table-wrap">
        <table class="survival-summary-table">
          <thead><tr><th scope="col">{{ t(summaryLabelKey) }}</th><th v-if="showSummaryCounts" scope="col">{{ t('records') }}</th><th v-if="showSummaryCounts" scope="col">{{ t('events') }}</th><th scope="col">{{ t('median') }}</th><th scope="col">{{ t('medianLower') }}<span v-if="confLevel !== null"> ({{ fmt(confLevel * 100) }}%)</span></th><th scope="col">{{ t('medianUpper') }}<span v-if="confLevel !== null"> ({{ fmt(confLevel * 100) }}%)</span></th><th v-if="hasRestrictedMean" scope="col">{{ t('restrictedMean') }}</th></tr></thead>
          <tbody>
            <tr v-for="row in summaryRows" :key="row.stratum">
              <th scope="row">{{ row.stratum }}</th><td v-if="showSummaryCounts">{{ row.records }}</td><td v-if="showSummaryCounts">{{ row.events }}</td><td>{{ fmt(row.median) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td><td v-if="hasRestrictedMean">{{ fmt(row.restrictedMean) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul v-if="fit.warnings?.length" class="survival-summary-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warning }}</li></ul>
    </section>
    <section v-if="showRiskTable" class="survival-risk-section" aria-labelledby="survival-risk-title">
      <h4 id="survival-risk-title">{{ t('riskTable') }}</h4>
      <div class="survival-risk-table-wrap">
        <table v-if="detailedRows.length" class="survival-risk-table">
          <thead><tr><th scope="col">{{ t('group') }}</th><th scope="col">{{ t('time') }}</th><th scope="col">{{ t('atRisk') }}</th><th scope="col">{{ t('events') }}</th><th scope="col">{{ t('censored') }}</th><th scope="col">{{ t('survivalProbability') }}</th></tr></thead>
          <tbody>
            <tr v-for="(row, index) in detailedRows" :key="index">
              <th scope="row">{{ row.group }}</th><td>{{ formatTime(row.x) }}</td><td>{{ row.nRisk }}</td><td>{{ row.nEvent }}</td><td>{{ row.nCensor }}</td><td>{{ fmt(row.surv) }}</td>
            </tr>
          </tbody>
        </table>
        <table v-else class="survival-risk-table">
          <thead><tr><th>{{ t('group') }}</th><th v-for="time in riskTimes" :key="time">{{ formatTime(time) }}</th></tr></thead>
          <tbody>
            <tr v-for="row in riskRows" :key="row.group">
              <th scope="row">{{ row.group }}</th>
              <td v-for="(value, index) in row.values" :key="riskTimes[index]">{{ value }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </section>
</template>

<style scoped>
.survival-plot { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.survival-plot-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .5rem; }
.survival-plot-heading h3, .survival-risk-section h4 { margin: 0; font-size: 1rem; }
.survival-plot-heading span { color: var(--muted, #586579); font-size: .875rem; }
.survival-plot-host { min-height: 280px; width: 100%; margin-top: .75rem; }
.survival-plot-host :deep(svg) { display: block; max-width: 100%; height: auto; }
.survival-summary-section, .survival-risk-section { margin-top: 1rem; }
.survival-summary-section h4, .survival-risk-section h4 { margin: 0; font-size: .95rem; }
.survival-summary-table-wrap { overflow-x: auto; margin-top: .5rem; }
.survival-summary-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.survival-summary-table th, .survival-summary-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .45rem .6rem; text-align: right; white-space: nowrap; }
.survival-summary-table th:first-child { text-align: left; }
.survival-summary-warnings { color: var(--muted, #586579); font-size: .875rem; }
.survival-risk-table-wrap { overflow-x: auto; margin-top: .5rem; }
.survival-risk-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.survival-risk-table th, .survival-risk-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .45rem .6rem; text-align: right; white-space: nowrap; }
.survival-risk-table th:first-child { text-align: left; }
</style>
