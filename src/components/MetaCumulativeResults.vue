<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';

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
const chartPoints = computed(() => {
  const values = rows.value.flatMap((row) => [row.lower, row.upper]).filter(Number.isFinite).map((v) => props.exponentiate ? Math.exp(v) : v);
  let min = values.length ? Math.min(...values) : 0, max = values.length ? Math.max(...values) : 1;
  if (max - min < 1e-12) { min -= 1; max += 1; }
  const pad = (max - min) * 0.08; min -= pad; max += pad;
  const n = rows.value.length;
  const y = (v) => 250 - 205 * ((v - min) / (max - min));
  return rows.value.map((row, i) => ({
    ...row,
    x: n <= 1 ? 294 : 48 + (500 * i) / (n - 1),
    y: y(props.exponentiate ? Math.exp(row.estimate) : row.estimate),
    low: y(props.exponentiate ? Math.exp(row.lower) : row.lower),
    high: y(props.exponentiate ? Math.exp(row.upper) : row.upper),
  }));
});
const linePoints = computed(() => chartPoints.value.map((point) => point.x + ',' + point.y).join(' '));
</script>

<template>
  <section class="meta-cumulative-results" aria-labelledby="meta-cumulative-results-title">
    <h3 id="meta-cumulative-results-title">{{ t('metaCumulativeEstimates') }}</h3>
    <p class="meta-cumulative-baseline">{{ t('metaCumulativeOverall') }}: <strong>{{ effect(overall['TE.' + pooledKey]) }}</strong> ({{ effect(overall['lower.' + pooledKey]) }}, {{ effect(overall['upper.' + pooledKey]) }}) · {{ t('metaCumulativePooled') }}: {{ t(pooled === 'random' ? 'metaRandom' : 'metaCommon') }}</p>
    <p class="meta-cumulative-hint">{{ t('metaCumulativeOrder') }}: <strong>{{ orderName || t('metaCumulativeWorksheetOrder') }}</strong></p>
    <h3 class="meta-cumulative-chart-title">{{ t('metaCumulativePlotTitle') }}</h3>
    <div class="meta-cumulative-chart-wrap">
      <svg viewBox="0 0 580 300" role="img" :aria-label="t('metaCumulativePlotTitle')" class="meta-cumulative-chart">
        <line x1="44" y1="250" x2="548" y2="250" stroke="currentColor" stroke-width="1" />
        <line x1="44" y1="30" x2="44" y2="250" stroke="currentColor" stroke-width="1" />
        <text x="296" y="289" text-anchor="middle">{{ t('metaCumulativeStep') }}</text>
        <text x="12" y="140" text-anchor="middle" transform="rotate(-90 12 140)">{{ t('estimate') }}</text>
        <polyline :points="linePoints" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".8" />
        <g v-for="point in chartPoints" :key="point.index">
          <line :x1="point.x" :x2="point.x" :y1="point.low" :y2="point.high" stroke="currentColor" stroke-width="1.2" />
          <circle :cx="point.x" :cy="point.y" r="4.5" fill="currentColor"><title>{{ point.index }} · {{ point.study }}: {{ effect(point.estimate) }} ({{ effect(point.lower) }}, {{ effect(point.upper) }})</title></circle>
        </g>
      </svg>
    </div>
    <div class="meta-cumulative-table-wrap">
      <table class="meta-cumulative-table">
        <thead><tr><th scope="col">{{ t('metaCumulativeStep') }}</th><th scope="col">{{ t('study') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th><th scope="col">{{ t('tauSquared') }}</th><th scope="col">{{ t('iSquared') }}</th></tr></thead>
        <tbody><tr v-for="row in rows" :key="row.index"><td>{{ row.index }}</td><th scope="row">{{ row.study }}</th><td>{{ effect(row.estimate) }}</td><td>{{ raw(row.se) }}</td><td>{{ effect(row.lower) }}</td><td>{{ effect(row.upper) }}</td><td>{{ p(row.p) }}</td><td>{{ raw(row.tau2) }}</td><td>{{ raw(row.i2) }}%</td></tr></tbody>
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
.meta-cumulative-chart-wrap { max-width: 680px; margin: .5rem auto; }
.meta-cumulative-chart { display: block; width: 100%; color: var(--text, #243044); }
.meta-cumulative-chart text { fill: currentColor; font-size: 14px; }
.meta-cumulative-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-cumulative-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-cumulative-table th, .meta-cumulative-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-cumulative-table th:nth-child(2) { text-align: left; }
</style>
