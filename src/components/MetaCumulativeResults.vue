<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import EstimatesChart from './EstimatesChart.vue';

const props = defineProps({
  overall: { type: Object, required: true },
  cumulative: { type: Object, required: true },
  studyLabels: { type: Array, required: true },
  pooled: { type: String, default: 'random' },
  exponentiate: { type: Boolean, default: false },
  orderName: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const raw = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const percent = (value) => Number.isFinite(value) ? `${raw(value)}%` : '—';
const effect = (value) => Number.isFinite(value) ? nf.value.format(props.exponentiate ? Math.exp(value) : value) : '—';
const p = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const pooledKey = computed(() => props.pooled === 'random' ? 'random' : 'common');
const rows = computed(() => props.studyLabels.map((study, index) => ({
  index: index + 1,
  study,
  estimate: props.cumulative.TE[index],
  se: props.cumulative.seTE[index],
  lower: props.cumulative.lower[index],
  upper: props.cumulative.upper[index],
  p: props.cumulative.pval[index],
  tau2: props.cumulative.tau2[index],
  i2: props.cumulative.I2[index] * 100,
})));
// Each line has the studies so far: the first alone, then one more each time.
const chartRows = computed(() => rows.value.map(({ study, index, estimate, lower, upper }) => ({ name: index === 1 ? String(study) : `+ ${study}`, estimate, lower, upper })));
</script>

<template>
  <section class="meta-cumulative-results" aria-labelledby="meta-cumulative-results-title">
    <h3 id="meta-cumulative-results-title">{{ t('metaCumulativeEstimates') }}</h3>
    <p class="meta-cumulative-baseline">{{ t('metaCumulativeOverall') }}: <strong>{{ effect(overall['TE.' + pooledKey]) }}</strong> ({{ effect(overall['lower.' + pooledKey]) }}, {{ effect(overall['upper.' + pooledKey]) }}) · {{ t('metaCumulativePooled') }}: {{ t(pooled === 'random' ? 'metaRandom' : 'metaCommon') }}</p>
    <p class="meta-cumulative-hint">{{ t('metaCumulativeOrder') }}: <strong>{{ orderName || t('metaCumulativeWorksheetOrder') }}</strong></p>
    <h3 class="meta-cumulative-chart-title">{{ t('metaCumulativePlotTitle') }}</h3>
    <EstimatesChart :rows="chartRows" :exponentiate="exponentiate" :level="overall.levelMa ?? 0.95" :title="t('metaCumulativePlotTitle')" :locale="locale" filename="meta-cumulative" />
    <div class="meta-cumulative-table-wrap">
      <table class="meta-cumulative-table">
        <thead><tr><th scope="col">{{ t('metaCumulativeStep') }}</th><th scope="col">{{ t('study') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th><th scope="col">{{ t('tauSquared') }}</th><th scope="col">{{ t('iSquared') }}</th></tr></thead>
        <tbody><tr v-for="row in rows" :key="row.index"><td>{{ row.index }}</td><th scope="row">{{ row.study }}</th><td>{{ effect(row.estimate) }}</td><td>{{ raw(row.se) }}</td><td>{{ effect(row.lower) }}</td><td>{{ effect(row.upper) }}</td><td>{{ p(row.p) }}</td><td>{{ raw(row.tau2) }}</td><td>{{ percent(row.i2) }}</td></tr></tbody>
      </table>
    </div>
    <p class="meta-cumulative-hint">{{ t('metaCumulativeHint') }}</p>
  </section>
</template>

<style scoped>
.meta-cumulative-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.meta-cumulative-results h3 { margin: 0; font-size: 1rem; }
.meta-cumulative-baseline, .meta-cumulative-hint { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.meta-cumulative-chart-title { margin-top: 1.25rem !important; }
.meta-cumulative-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-cumulative-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-cumulative-table th, .meta-cumulative-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-cumulative-table th:nth-child(2) { text-align: left; }
</style>
