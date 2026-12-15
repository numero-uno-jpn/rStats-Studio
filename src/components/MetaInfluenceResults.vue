<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  overall: { type: Object, required: true },
  influence: { type: Object, required: true },
  baujatPlotData: { type: Object, required: true },
  studyLabels: { type: Array, required: true },
  pooled: { type: String, default: 'common' },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const raw = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const effect = (value) => Number.isFinite(value) ? nf.value.format(props.exponentiate ? Math.exp(value) : value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const pooledKey = computed(() => props.pooled === 'random' ? 'random' : 'common');
const rows = computed(() => props.studyLabels.map((label, index) => ({
  index, label,
  estimate: props.influence.TE[index],
  se: props.influence.seTE[index],
  lower: props.influence.lower[index],
  upper: props.influence.upper[index],
  p: props.influence.pval[index],
  tau2: props.influence.tau2[index],
  i2: props.influence.I2[index] * 100,
})));
const baujatRows = computed(() => (props.baujatPlotData?.layers?.studies || []).map((point, index) => {
  const studyIndex = Number.isInteger(point.id) ? point.id - 1 : index;
  return {
    index: studyIndex,
    label: props.studyLabels[studyIndex] || point.label || 'Study ' + (studyIndex + 1),
    x: point.x,
    y: point.y,
  };
}));
const chartPoints = computed(() => {
  const xs = baujatRows.value.map((point) => point.x).filter(Number.isFinite);
  const ys = baujatRows.value.map((point) => point.y).filter(Number.isFinite);
  const maxX = Math.max(1e-12, ...xs), maxY = Math.max(1e-12, ...ys);
  return baujatRows.value.map((point) => ({ ...point, cx: 44 + 500 * point.x / maxX, cy: 250 - 205 * point.y / maxY }));
});
</script>

<template>
  <section class="meta-influence-results" aria-labelledby="meta-influence-results-title">
    <h3 id="meta-influence-results-title">{{ t('metaInfluenceLeaveOneOut') }}</h3>
    <p class="meta-influence-baseline">{{ t('metaInfluenceBaseline') }}: <strong>{{ effect(overall['TE.' + pooledKey]) }}</strong> ({{ effect(overall['lower.' + pooledKey]) }}, {{ effect(overall['upper.' + pooledKey]) }}) · {{ t('metaInfluencePooled') }}: {{ t(pooled === 'random' ? 'metaRandom' : 'metaCommon') }}</p>
    <div class="meta-influence-table-wrap">
      <table class="meta-influence-table meta-influence-loo-table">
        <thead><tr><th scope="col">{{ t('metaInfluenceOmittedStudy') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th><th scope="col">{{ t('tauSquared') }}</th><th scope="col">{{ t('iSquared') }}</th></tr></thead>
        <tbody><tr v-for="row in rows"  :key="row.index"><th scope="row">{{ row.label }}</th><td>{{ effect(row.estimate) }}</td><td>{{ raw(row.se) }}</td><td>{{ effect(row.lower) }}</td><td>{{ effect(row.upper) }}</td><td>{{ fmtP(row.p) }}</td><td>{{ raw(row.tau2) }}</td><td>{{ raw(row.i2) }}%</td></tr></tbody>
      </table>
    </div>
    <h3 class="meta-influence-baujat-title">{{ t('metaBaujatTitle') }}</h3>
    <p class="meta-influence-hint">{{ t('metaBaujatHint') }}</p>
    <div class="meta-influence-chart-wrap">
      <svg viewBox="0 0 580 300" role="img" :aria-label="t('metaBaujatTitle')" class="meta-influence-chart">
        <line x1="44" y1="250" x2="548" y2="250" stroke="currentColor" stroke-width="1" />
        <line x1="44" y1="30" x2="44" y2="250" stroke="currentColor" stroke-width="1" />
        <text x="296" y="289" text-anchor="middle">{{ t('metaBaujatQContribution') }}</text>
        <text x="12" y="140" text-anchor="middle" transform="rotate(-90 12 140)">{{ t('metaBaujatEffectInfluence') }}</text>
        <g v-for="point in chartPoints"  :key="point.index">
          <circle :cx="point.cx" :cy="point.cy" r="5" fill="currentColor" opacity=".78"><title>{{ point.label }}: {{ t('metaBaujatQContribution') }}={{ raw(point.x) }}, {{ t('metaBaujatEffectInfluence') }}={{ raw(point.y) }}</title></circle>
        </g>
      </svg>
    </div>
    <div class="meta-influence-table-wrap">
      <table class="meta-influence-table meta-influence-baujat-table">
        <thead><tr><th scope="col">{{ t('study') }}</th><th scope="col">{{ t('metaBaujatQContribution') }}</th><th scope="col">{{ t('metaBaujatEffectInfluence') }}</th></tr></thead>
        <tbody><tr v-for="row in baujatRows" :key="row.label"><th scope="row">{{ row.label }}</th><td>{{ raw(row.x) }}</td><td>{{ raw(row.y) }}</td></tr></tbody>
      </table>
    </div>
    <p v-if="overall.warnings?.length || influence.warnings?.length" class="meta-influence-hint">{{ [...new Set([...(overall.warnings || []), ...(influence.warnings || [])])].join(' ') }}</p>
  </section>
</template>

<style scoped>
.meta-influence-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.meta-influence-results h3 { margin: 0; font-size: 1rem; }
.meta-influence-baseline, .meta-influence-hint { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.meta-influence-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-influence-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-influence-table th, .meta-influence-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-influence-table th:first-child { text-align: left; }
.meta-influence-baujat-title { margin-top: 1.5rem !important; }
.meta-influence-chart-wrap { max-width: 680px; margin: .5rem auto; }
.meta-influence-chart { display: block; width: 100%; color: var(--text, #243044); }
.meta-influence-chart text { fill: currentColor; font-size: 14px; }
</style>
