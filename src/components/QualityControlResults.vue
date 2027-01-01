<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { resultTableText } from '../i18n/result-tables.js';
import ResultFigure from './ResultFigure.vue';
import { qualityControlSpec } from '../charts/quality-control.js';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  chartType: { type: String, required: true },
  qccType: { type: String, default: 'xbar.one' },
  fit: { type: Object, required: true },
  plotData: { type: Object, required: true },
  capability: { type: Object, default: null },
  capabilityError: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const T = computed(() => resultTableText(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Array.isArray(value) ? value.map((item) => fmt(item)).join(', ') : Number.isFinite(value) ? nf.value.format(value) : '—';
const violationCount = computed(() => {
  if (props.chartType === 'shewhart') return (props.fit.violations?.beyondLimits?.length || 0) + (props.fit.violations?.violatingRuns?.length || 0);
  if (props.chartType === 'cusum') return (props.fit.violations?.lower?.length || 0) + (props.fit.violations?.upper?.length || 0);
  return props.fit.violations?.length || 0;
});
const titleKey = computed(() => props.chartType === 'shewhart'
  ? ({ 'xbar.one': 'qualityControlQccIndividuals', xbar: 'qualityControlQccXbar', R: 'qualityControlQccR', S: 'qualityControlQccS', p: 'qualityControlQccP', np: 'qualityControlQccNp', c: 'qualityControlQccC', u: 'qualityControlQccU', g: 'qualityControlQccG' }[props.qccType] || 'qualityControlShewhart')
  : props.chartType === 'cusum' ? 'qualityControlCusum' : 'qualityControlEwma');

const chartSpec = computed(() => {
  const data = { chartType: props.chartType, layers: props.plotData.layers, labels: { x: t.value('qualityControlObservation'), y: t.value('qualityControlStatistic'), signal: t.value('qualityControlViolations') }, format: fmt };
  return (Plot, context) => qualityControlSpec(Plot, context, data);
});
const chartTableRows = computed(() => {
  if (props.chartType === 'shewhart') return props.plotData.layers.points;
  if (props.chartType === 'cusum') return props.plotData.layers.sums;
  return props.plotData.layers.points;
});
const chartTable = computed(() => ({
  columns: [
    { key: 'x', label: t.value('qualityControlObservation') },
    { key: 'y', label: t.value('qualityControlStatistic') },
  ],
  rows: chartTableRows.value,
}));
</script>

<template>
  <section class="quality-control-results" aria-labelledby="quality-control-title">
    <h3 id="quality-control-title">{{ t(titleKey) }}</h3>
    <p class="quality-control-meta">
      <span v-if="fit.newstatistics?.length">{{ t('qualityControlNewDataCount') }}: {{ fit.newstatistics.length }} · </span>
      {{ t('qualityControlCenter') }}: {{ fmt(fit.center) }}
      · {{ t('qualityControlStdDev') }}: {{ fmt(fit.stdDev) }}
      · {{ t('qualityControlViolations') }}: {{ violationCount }}
    </p>
    <ResultFigure figure-id="quality-control-chart" shape="wide" :spec="chartSpec" :title="t(titleKey)" :table="chartTable" :locale="locale" host-class="quality-control-plot-host" filename="quality-control-chart" />
    <section v-if="capability || capabilityError" class="process-capability-section">
      <h4>{{ t('qualityControlCapability') }}</h4>
      <p v-if="capability" class="quality-control-meta">
        {{ t('qualityControlCapabilityN') }}: {{ capability.nobs }} · {{ t('qualityControlCapabilityTarget') }}: {{ fmt(capability.target) }} · {{ t('qualityControlCapabilitySpecs') }}: {{ fmt(capability.specLimits) }}
      </p>
      <div v-if="capability" class="quality-control-table-wrap">
        <table class="process-capability-table">
          <thead><tr><th scope="col">{{ t('qualityControlCapabilityIndex') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('ciLowerLimit') }}</th><th scope="col">{{ t('ciUpperLimit') }}</th></tr></thead>
          <tbody><tr v-for="(name, index) in capability.indices.names" :key="name"><th scope="row">{{ name }}</th><td>{{ fmt(capability.indices.value[index]) }}</td><td>{{ fmt(capability.indices.lower[index]) }}</td><td>{{ fmt(capability.indices.upper[index]) }}</td></tr></tbody>
        </table>
      </div>
      <p v-if="capability" class="quality-control-meta">
        {{ t('qualityControlExpectedBelow') }}: {{ fmt(capability.exp[0]) }} · {{ t('qualityControlExpectedAbove') }}: {{ fmt(capability.exp[1]) }}
        <br>
        {{ t('qualityControlObservedBelow') }}: {{ fmt(capability.obs[0]) }} · {{ t('qualityControlObservedAbove') }}: {{ fmt(capability.obs[1]) }}
      </p>
      <p v-if="capability" class="quality-control-meta">{{ T('capabilityAssumes') }}</p>
      <p v-if="capabilityError" class="quality-control-warnings">{{ t('qualityControlCapabilityUnavailable') }} {{ capabilityError }}</p>
      <ul v-if="capability?.warnings?.length" class="quality-control-warnings"><li v-for="(warning, index) in capability.warnings" :key="index">{{ warningText(warning, locale) }}</li></ul>
    </section>
    <ul v-if="fit.warnings?.length" class="quality-control-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warningText(warning, locale) }}</li></ul>
  </section>
</template>

<style scoped>
.quality-control-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.quality-control-results h3 { margin: 0; font-size: 1rem; }
.quality-control-meta { color: var(--muted, #586579); font-size: .875rem; font-variant-numeric: tabular-nums; }
.quality-control-warnings { color: var(--muted, #586579); font-size: .875rem; }
.process-capability-section { margin-top: 1rem; }
.process-capability-section h4 { margin: 0 0 .5rem; font-size: .92rem; }
.quality-control-table-wrap { overflow-x: auto; }
.process-capability-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.process-capability-table th, .process-capability-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .4rem .55rem; text-align: right; white-space: nowrap; }
.process-capability-table th:first-child { text-align: left; }
</style>
