<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import { blandAltmanSpec } from '../charts/bland-altman.js';

const props = defineProps({
  fit: { type: Object, required: true },
  plotData: { type: Object, required: true },
  // The worksheet's row of each pair (analyses/row-numbers.js).
  rowNumbers: { type: Array, required: true },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const intervalRows = computed(() => props.plotData.layers.intervals.map((interval) => ({
  kind: interval.kind,
  lower: interval.lower,
  upper: interval.upper,
})));
const points = computed(() => props.plotData.layers.points.map((point, index) => ({ ...point, index: props.rowNumbers[index] })));
const lineRows = computed(() => props.plotData.layers.lines.map((line) => ({
  kind: line.kind,
  kindKey: line.kind === 'lower limit' ? 'blandAltmanLower' : line.kind === 'upper limit' ? 'blandAltmanUpper' : 'blandAltmanMeanDifference',
  value: line.y,
})));
const chartSpec = computed(() => {
  const lines = lineRows.value.map((row) => ({ label: t.value(row.kindKey), value: row.value, text: fmt(row.value), mean: row.kind === 'mean difference' }));
  const labels = { x: t.value('blandAltmanMean'), y: t.value('blandAltmanDifference'), pair: t.value('blandAltmanPair') };
  const data = { points: points.value, lines, labels };
  return (Plot, context) => blandAltmanSpec(Plot, context, data);
});
const chartTable = computed(() => ({
  columns: [
    { key: 'index', label: t.value('blandAltmanPair') },
    { key: 'x', label: t.value('blandAltmanMean') },
    { key: 'y', label: t.value('blandAltmanDifference') },
  ],
  rows: points.value,
}));
</script>

<template>
  <section class="bland-altman-results" aria-labelledby="bland-altman-title">
    <h3 id="bland-altman-title">{{ t('blandAltmanPlot') }}</h3>
    <p class="bland-altman-meta">{{ t('records') }}: {{ fit.n }} · {{ t('blandAltmanConfidence') }}: {{ fmt(fit.confLevel * 100) }}%</p>
    <PlotChart :spec="chartSpec" :title="t('blandAltmanPlot')" :table="chartTable" :locale="locale" :height="360" host-class="bland-altman-plot-host" filename="bland-altman" />
    <h3>{{ t('blandAltmanLimits') }}</h3>
    <div class="bland-altman-table-wrap">
      <table class="bland-altman-table">
        <thead><tr><th scope="col">{{ t('blandAltmanMeasure') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('ciLowerLimit') }}</th><th scope="col">{{ t('ciUpperLimit') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in lineRows" :key="row.kind">
            <th scope="row">{{ t(row.kindKey) }}</th>
            <td>{{ fmt(row.value) }}</td>
            <td>{{ fmt(intervalRows.find((item) => item.kind === row.kind)?.lower) }}</td>
            <td>{{ fmt(intervalRows.find((item) => item.kind === row.kind)?.upper) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="fit.warnings?.length" class="bland-altman-warnings">{{ fit.warnings.join(' · ') }}</p>
  </section>
</template>

<style scoped>
.bland-altman-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.bland-altman-results h3 { margin: 0; font-size: 1rem; }
.bland-altman-meta { color: var(--muted, #586579); font-size: .875rem; }
.bland-altman-results :deep(.bland-altman-plot-host) { width: 100%; min-height: 340px; margin: .75rem 0 1.25rem; }
.bland-altman-table-wrap { overflow-x: auto; margin-top: .75rem; }
.bland-altman-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.bland-altman-table th, .bland-altman-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.bland-altman-table th:first-child { text-align: left; }
.bland-altman-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
