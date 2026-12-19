<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import { coxphZphSpec } from '../charts/coxph-zph.js';

const props = defineProps({
  diagnostics: { type: Object, default: null },
  error: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const terms = computed(() => (props.diagnostics?.rowNames || []).filter((name) => name !== 'GLOBAL'));
const tests = computed(() => {
  const d = props.diagnostics;
  if (!d) return [];
  return d.rowNames.map((term, i) => ({
    term,
    chisq: d.chisq?.[i],
    df: d.df?.[i],
    p: d.p?.[i],
    global: term === 'GLOBAL',
  }));
});
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const points = computed(() => {
  const d = props.diagnostics;
  if (!d || !Array.isArray(d.y)) return [];
  const rows = [];
  d.y.forEach((values, i) => values.forEach((value, j) => {
    if (Number.isFinite(value) && Number.isFinite(d.x?.[i])) {
      rows.push({ time: d.x[i], residual: value, term: terms.value[j] || 'Term ' + (j + 1), residualLabel: fmt(value) });
    }
  }));
  return rows;
});
const chartSpec = computed(() => {
  const data = { points: points.value, labels: { x: t.value('phTransformedTime'), y: t.value('phScaledSchoenfeld') } };
  return (Plot, context) => coxphZphSpec(Plot, context, data);
});
const chartTable = computed(() => ({
  columns: [
    { key: 'term', label: t.value('term') },
    { key: 'time', label: t.value('phTransformedTime') },
    { key: 'residual', label: t.value('phScaledSchoenfeld') },
  ],
  rows: points.value,
}));
</script>

<template>
  <section class="cox-zph-diagnostics" aria-labelledby="cox-zph-title">
    <h3 id="cox-zph-title">{{ t('phDiagnosticsTitle') }}</h3>
    <p v-if="error" class="cox-zph-message" role="status">{{ t('phDiagnosticsUnavailable') }} {{ error }}</p>
    <template v-else-if="diagnostics">
      <p class="cox-zph-description">{{ t('phDiagnosticsHint') }}</p>
      <PlotChart :spec="chartSpec" :title="t('phResidualPlot')" :table="chartTable" :locale="locale" :height="300" host-class="cox-zph-plot-host" filename="cox-zph" />
      <div class="cox-zph-table-wrap">
        <table class="cox-zph-table">
          <thead><tr><th scope="col">{{ t('term') }}</th><th scope="col">{{ t('chiSquare') }}</th><th scope="col">{{ t('df') }}</th><th scope="col">{{ t('p') }}</th></tr></thead>
          <tbody>
            <tr v-for="row in tests" :key="row.term" :class="{ 'cox-zph-global': row.global }">
              <th scope="row">{{ row.term === 'GLOBAL' ? t('global') : row.term }}</th>
              <td>{{ fmt(row.chisq) }}</td><td>{{ fmt(row.df) }}</td><td>{{ fmtP(row.p) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul v-if="diagnostics.warnings?.length" class="cox-zph-warnings">
        <li v-for="(warning, index) in diagnostics.warnings" :key="index">{{ warning }}</li>
      </ul>
      <p class="cox-zph-footnote">{{ t('phDiagnosticsInterpretation') }}</p>
    </template>
    <p v-else class="cox-zph-message">{{ t('phDiagnosticsUnavailable') }}</p>
  </section>
</template>

<style scoped>
.cox-zph-diagnostics { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.cox-zph-diagnostics h3 { margin: 0; font-size: 1rem; }
.cox-zph-description, .cox-zph-footnote, .cox-zph-message { color: var(--muted, #586579); font-size: .875rem; line-height: 1.55; }
.cox-zph-diagnostics :deep(.cox-zph-plot-host) { width: 100%; min-height: 280px; margin-top: .75rem; }
.cox-zph-table-wrap { overflow-x: auto; margin-top: .75rem; }
.cox-zph-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.cox-zph-table th, .cox-zph-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.cox-zph-table th:first-child { text-align: left; }
.cox-zph-global { font-weight: 700; }
.cox-zph-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
