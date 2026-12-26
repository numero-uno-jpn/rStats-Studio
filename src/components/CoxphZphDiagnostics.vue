<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { resultTableText } from '../i18n/result-tables.js';
import PlotChart from './PlotChart.vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS } from '../charts/figure-look.js';
import { coxphZphSpec } from '../charts/coxph-zph.js';
import { withNames } from '../analyses/coefficient-names.js';
import { changedColumn } from '../analyses/coxph/changes.js';
import { columnsIn } from '../services/result-names.js';

const props = defineProps({
  diagnostics: { type: Object, default: null },
  record: { type: Object, default: null },
  error: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const columns = computed(() => columnsIn(props.record));
// Something that changed during the follow-up (analyses/coxph/changes.js) is called after the column with its time.
const nameOf = (term) => {
  const changed = changedColumn(props.record?.result?.changes, term);
  return changed ? resultTableText(props.locale)('coxAfter', { name: withNames(changed, columns.value) }) : withNames(term, columns.value);
};
const terms = computed(() => (props.diagnostics?.rowNames || []).filter((name) => name !== 'GLOBAL').map(nameOf));
const tests = computed(() => {
  const d = props.diagnostics;
  if (!d) return [];
  return d.rowNames.map((term, i) => ({
    term: term === 'GLOBAL' ? term : nameOf(term),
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
// A chart for each term: their residuals have scales of their own.
const charts = computed(() => [...new Set(points.value.map(({ term }) => term))].map((term) => {
  const rows = points.value.filter((point) => point.term === term);
  const labels = { x: t.value('phTransformedTime'), y: t.value('phScaledSchoenfeld') };
  return {
    term,
    spec: (Plot, context) => coxphZphSpec(Plot, context, { points: rows, labels }),
    table: { columns: [{ key: 'term', label: t.value('term') }, { key: 'time', label: labels.x }, { key: 'residual', label: labels.y }], rows },
  };
}));
</script>

<template>
  <section class="cox-zph-diagnostics" aria-labelledby="cox-zph-title">
    <h3 id="cox-zph-title">{{ t('phDiagnosticsTitle') }}</h3>
    <p v-if="error" class="cox-zph-message" role="status">{{ t('phDiagnosticsUnavailable') }} {{ error }}</p>
    <template v-else-if="diagnostics">
      <p class="cox-zph-description">{{ t('phDiagnosticsHint') }}</p>
      <ResultFigure figure-id="cox-zph" shape="panel" group :count="charts.length" :without="[...COLOURS, 'lineWidth']" :locale="locale"><template #default="{ height }">
<div class="cox-zph-charts figure-group">
        <figure v-for="chart in charts" :key="chart.term"><figcaption>{{ chart.term }}</figcaption>
          <PlotChart :spec="chart.spec" :title="t('phResidualPlot') + ': ' + chart.term" :table="chart.table" :locale="locale" :height="height" host-class="cox-zph-plot-host" filename="cox-zph" />
        </figure>
      </div>
</template></ResultFigure>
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
.cox-zph-charts figure { margin: .75rem 0 0; min-width: 0; }
.cox-zph-charts figcaption { font-weight: 600; font-size: .875rem; }
.cox-zph-table-wrap { overflow-x: auto; margin-top: .75rem; }
.cox-zph-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.cox-zph-table th, .cox-zph-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.cox-zph-table th:first-child { text-align: left; }
.cox-zph-global { font-weight: 700; }
.cox-zph-warnings { color: var(--muted, #586579); font-size: .875rem; }
</style>
