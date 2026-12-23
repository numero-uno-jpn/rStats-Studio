<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import { coxphForestSpec } from '../charts/coxph-forest.js';

const props = defineProps({
  plotData: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  confLevel: { type: Number, default: 0.95 },
  // Without the table, where the result tables have it.
  withTable: { type: Boolean, default: true },
});
const t = computed(() => createTranslator(props.locale));
const rows = computed(() => props.plotData.layers.rows.map((row) => ({
  ...row,
  label: row.level ? row.term + ' (' + row.level + ')' : row.term,
})));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const chartHeight = computed(() => Math.max(280, rows.value.length * 42 + 90));
const chartSpec = computed(() => {
  const data = { rows: rows.value, labels: { x: t.value('hazardRatio') } };
  return (Plot, context) => coxphForestSpec(Plot, context, data);
});
const chartTable = computed(() => ({
  columns: [
    { key: 'label', label: t.value('variable') },
    { key: 'estimate', label: t.value('hazardRatio') },
    { key: 'lower', label: t.value('coxLowerCI') },
    { key: 'upper', label: t.value('coxUpperCI') },
  ],
  rows: rows.value,
}));
</script>

<template>
  <section class="cox-forest-plot" aria-labelledby="cox-forest-title">
    <h3 id="cox-forest-title">{{ t('coxForestPlot') }}</h3>
    <PlotChart :spec="chartSpec" :title="t('coxForestPlot')" :table="chartTable" :locale="locale" :height="chartHeight" host-class="cox-forest-plot-host" filename="cox-forest-plot" />
    <div v-if="withTable" class="cox-forest-table-wrap">
      <table class="cox-forest-table">
        <thead><tr><th>{{ t('variable') }}</th><th>{{ t('hazardRatio') }}</th><th>{{ t('coxLowerCI') }} ({{ fmt(confLevel * 100) }}%)</th><th>{{ t('coxUpperCI') }} ({{ fmt(confLevel * 100) }}%)</th><th>{{ t('p') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in rows" :key="row.coef || row.label">
            <th scope="row">{{ row.label }}<span v-if="row.reference" class="cox-reference"> ({{ t('referenceLevel') }})</span></th>
            <td>{{ fmt(row.estimate) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td><td>{{ fmtP(row.pValue) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="cox-forest-meta">{{ t('records') }}: {{ plotData.meta.n }} · {{ t('events') }}: {{ plotData.meta.nevent }}</p>
  </section>
</template>

<style scoped>
.cox-forest-plot { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.cox-forest-plot h3 { margin: 0; font-size: 1rem; }
.cox-forest-plot :deep(.cox-forest-plot-host) { min-height: 260px; width: 100%; margin-top: .75rem; }
.cox-forest-table-wrap { overflow-x: auto; margin-top: .75rem; }
.cox-forest-table { border-collapse: collapse; width: 100%; font-size: .875rem; font-variant-numeric: tabular-nums; }
.cox-forest-table th, .cox-forest-table td { border-bottom: 1px solid var(--border, #d8dee8); padding: .45rem .6rem; text-align: right; white-space: nowrap; }
.cox-forest-table th:first-child { text-align: left; }
.cox-reference { color: var(--muted, #586579); font-weight: 400; }
.cox-forest-meta { color: var(--muted, #586579); font-size: .875rem; margin-top: .65rem; }
</style>
