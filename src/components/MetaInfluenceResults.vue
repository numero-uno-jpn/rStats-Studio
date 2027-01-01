<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import EstimatesChart from './EstimatesChart.vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS } from '../charts/figure-look.js';
import { baujatSpec } from '../charts/meta-analysis.js';
import { warningTexts } from '../services/engine-warnings.js';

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
const percent = (value) => Number.isFinite(value) ? `${raw(value)}%` : '—';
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
const chartRows = computed(() => rows.value.map(({ label, estimate, lower, upper }) => ({ name: String(label), estimate, lower, upper })));
const baujatChart = computed(() => {
  const data = { points: baujatRows.value.filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y)), labels: { x: t.value('metaBaujatQContribution'), y: t.value('metaBaujatEffectInfluence') } };
  return (Plot, context) => baujatSpec(Plot, context, data);
});
const baujatTable = computed(() => ({ columns: [{ key: 'label', label: t.value('study') }, { key: 'x', label: t.value('metaBaujatQContribution') }, { key: 'y', label: t.value('metaBaujatEffectInfluence') }], rows: baujatRows.value }));
</script>

<template>
  <section class="meta-influence-results" aria-labelledby="meta-influence-results-title">
    <h3 id="meta-influence-results-title">{{ t('metaInfluenceLeaveOneOut') }}</h3>
    <p class="meta-influence-baseline">{{ t('metaInfluenceBaseline') }}: <strong>{{ effect(overall['TE.' + pooledKey]) }}</strong> ({{ effect(overall['lower.' + pooledKey]) }}, {{ effect(overall['upper.' + pooledKey]) }}) · {{ t('metaInfluencePooled') }}: {{ t(pooled === 'random' ? 'metaRandom' : 'metaCommon') }}</p>
    <EstimatesChart :rows="chartRows" :exponentiate="exponentiate" :level="overall.levelMa ?? 0.95" :title="t('metaInfluenceLeaveOneOut')" :locale="locale" filename="meta-leave-one-out" />
    <div class="meta-influence-table-wrap">
      <table class="meta-influence-table meta-influence-loo-table">
        <thead><tr><th scope="col">{{ t('metaInfluenceOmittedStudy') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('standardError') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th><th scope="col">{{ t('tauSquared') }}</th><th scope="col">{{ t('iSquared') }}</th></tr></thead>
        <tbody><tr v-for="row in rows"  :key="row.index"><th scope="row">{{ row.label }}</th><td>{{ effect(row.estimate) }}</td><td>{{ raw(row.se) }}</td><td>{{ effect(row.lower) }}</td><td>{{ effect(row.upper) }}</td><td>{{ fmtP(row.p) }}</td><td>{{ raw(row.tau2) }}</td><td>{{ percent(row.i2) }}</td></tr></tbody>
      </table>
    </div>
    <h3 class="meta-influence-baujat-title">{{ t('metaBaujatTitle') }}</h3>
    <p class="meta-influence-hint">{{ t('metaBaujatHint') }}</p>
    <ResultFigure figure-id="meta-baujat" shape="standard" :without="[...COLOURS, 'lineWidth']" :spec="baujatChart" :title="t('metaBaujatTitle')" :table="baujatTable" :locale="locale" host-class="baujat-plot-host" filename="meta-baujat" />
    <div class="meta-influence-table-wrap">
      <table class="meta-influence-table meta-influence-baujat-table">
        <thead><tr><th scope="col">{{ t('study') }}</th><th scope="col">{{ t('metaBaujatQContribution') }}</th><th scope="col">{{ t('metaBaujatEffectInfluence') }}</th></tr></thead>
        <tbody><tr v-for="row in baujatRows" :key="row.label"><th scope="row">{{ row.label }}</th><td>{{ raw(row.x) }}</td><td>{{ raw(row.y) }}</td></tr></tbody>
      </table>
    </div>
    <p v-if="overall.warnings?.length || influence.warnings?.length" class="meta-influence-hint">{{ warningTexts([...(overall.warnings || []), ...(influence.warnings || [])], locale).join(' ') }}</p>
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
</style>
