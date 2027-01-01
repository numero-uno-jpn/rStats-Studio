<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import ResultFigure from './ResultFigure.vue';
import { COLOURS, Y_AXIS } from '../charts/figure-look.js';
import { estimateText } from '../analyses/contingency/figures.js';
import { figureWords } from '../i18n/figure-words.js';
import { resultTableText } from '../i18n/result-tables.js';
import { metaAnalysisForestSpec, metaAnalysisFunnelSpec } from '../charts/meta-analysis.js';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  fit: { type: Object, required: true },
  forestData: { type: Object, required: true },
  funnelData: { type: Object, required: true },
  exponentiate: { type: Boolean, default: false },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 3 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const fmtP = (value) => Number.isFinite(value) ? (value < 0.001 ? '<0.001' : nf.value.format(value)) : '—';
const studies = computed(() => props.forestData.layers.studies || []);
const pooled = computed(() => props.forestData.layers.pooled || []);
const pooledLabel = (type) => type === 'common' ? t.value('metaCommon') : type === 'random' ? t.value('metaRandom') : t.value('metaPrediction');
const displayed = (value) => value;
// Where Hartung–Knapp is the advice (its explanation says so): three or more studies whose results differ. With two its interval can be very wide.
const intervalMayBeNarrow = computed(() => props.fit.methodRandomCi !== 'HK' && props.fit.k >= 3 && props.fit.tau2 > 0);

const forestHeight = computed(() => Math.max(220, 100 + (studies.value.length + pooled.value.length) * 28));
const forestChartSpec = computed(() => {
  const word = figureWords(props.locale);
  const percent = new Intl.NumberFormat(props.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const interval = resultTableText(props.locale)('ci', { level: Number((100 * (props.fit.levelMa ?? 0.95)).toFixed(2)) });
  const name = props.exponentiate ? word('effectRatio') : t.value('metaEffectScale');
  const data = {
    studies: studies.value.map((row) => ({ ...row, estimateLabel: fmt(row.estimate), text: estimateText(row), weightText: Number.isFinite(row.weight) ? `${percent.format(row.weight)}%` : '' })),
    pooled: pooled.value.map((row) => ({ ...row, typeLabel: pooledLabel(row.type), text: estimateText(row) })),
    diamonds: props.forestData.layers.diamonds ?? [],
    exponentiate: props.exponentiate,
    labels: { x: `${name} (${interval})`, estimate: interval, weight: word('weight') },
  };
  return (Plot, context) => metaAnalysisForestSpec(Plot, context, data);
});
const forestChartTable = computed(() => ({
  columns: [
    { key: 'label', label: t.value('study') },
    { key: 'estimate', label: t.value('estimate') },
    { key: 'lower', label: t.value('lowerCI') },
    { key: 'upper', label: t.value('upperCI') },
  ],
  rows: [...studies.value, ...pooled.value.map((row) => ({ ...row, label: pooledLabel(row.type) }))],
}));

const funnelChartSpec = computed(() => {
  const data = {
    region: props.funnelData.layers.region,
    reference: props.funnelData.meta.reference,
    points: props.funnelData.layers.studies,
    labels: { x: t.value('metaEffectScale'), y: t.value('metaStandardError'), study: t.value('study') },
  };
  return (Plot, context) => metaAnalysisFunnelSpec(Plot, context, data);
});
const funnelChartTable = computed(() => ({
  columns: [
    { key: 'x', label: t.value('metaEffectScale') },
    { key: 'y', label: t.value('metaStandardError') },
  ],
  rows: props.funnelData.layers.studies,
}));
</script>

<template>
  <section class="meta-results" aria-labelledby="meta-results-title">
    <h3 id="meta-results-title">{{ t('metaPooledEstimates') }}</h3>
    <div class="meta-table-wrap">
      <table class="meta-table meta-pooled-table">
        <thead><tr><th scope="col">{{ t('model') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('p') }}</th></tr></thead>
        <tbody><tr v-for="row in pooled" :key="row.type"><th scope="row">{{ pooledLabel(row.type) }}</th><td>{{ fmt(displayed(row.estimate)) }}</td><td>{{ fmt(displayed(row.lower)) }}</td><td>{{ fmt(displayed(row.upper)) }}</td><td>{{ row.type === 'prediction' ? '—' : fmtP(row.type === 'common' ? fit['pval.common'] : fit['pval.random']) }}</td></tr></tbody>
      </table>
    </div>
    <p v-if="intervalMayBeNarrow" class="meta-hint meta-interval-note">{{ resultTableText(locale)('metaNormalInterval') }}</p>
    <dl class="meta-stats">
      <div><dt>{{ t('studies') }}</dt><dd>{{ fit.k }}</dd></div>
      <div><dt>{{ t('tauSquared') }}</dt><dd>{{ fmt(fit.tau2) }}</dd></div>
      <div><dt>{{ t('tauSquaredCI') }}</dt><dd>{{ fmt(fit['lower.tau2']) }}–{{ fmt(fit['upper.tau2']) }}</dd></div>
      <div><dt>{{ t('iSquared') }}</dt><dd>{{ Number.isFinite(fit.I2) ? `${fmt(fit.I2 * 100)}%` : '—' }}</dd></div>
      <div><dt>{{ t('cochranQ') }}</dt><dd>{{ fmt(fit.Q) }}</dd></div>
      <div><dt>{{ t('heterogeneityP') }}</dt><dd>{{ fmtP(fit['pval.Q']) }}</dd></div>
      <div><dt>{{ t('tauMethod') }}</dt><dd>{{ fit.methodTau }}</dd></div>
      <div><dt>{{ t('randomCiMethod') }}</dt><dd>{{ fit.methodRandomCi === 'HK' ? 'Hartung–Knapp' : 'Classic' }}</dd></div>
    </dl>
    <h3 class="meta-plot-title">{{ t('metaForestPlot') }}</h3>
    <ResultFigure figure-id="meta-forest" shape="rows" :rows-height="forestHeight" :without="[...COLOURS, ...Y_AXIS, 'pointSize']" :spec="forestChartSpec" :title="t('metaForestPlot')" :table="forestChartTable" :locale="locale" host-class="meta-plot-host meta-forest-host" filename="meta-forest" />
    <div class="meta-study-table-wrap">
      <table class="meta-table">
        <thead><tr><th scope="col">{{ t('study') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th><th scope="col">{{ t('weight') }}</th></tr></thead>
        <tbody><tr v-for="row in studies" :key="row.label + '-' + row.y"><th scope="row">{{ row.label }}</th><td>{{ fmt(displayed(row.estimate)) }}</td><td>{{ fmt(displayed(row.lower)) }}</td><td>{{ fmt(displayed(row.upper)) }}</td><td>{{ fmt(row.weight) }}%</td></tr></tbody>
      </table>
    </div>
    <h3 class="meta-plot-title">{{ t('metaFunnelPlot') }}</h3>
    <p class="meta-hint">{{ t('metaFunnelHint') }}</p>
    <ResultFigure figure-id="meta-funnel" shape="standard" :without="COLOURS" :spec="funnelChartSpec" :title="t('metaFunnelPlot')" :table="funnelChartTable" :locale="locale" host-class="meta-plot-host" filename="meta-funnel" />
    <ul v-if="fit.warnings?.length" class="meta-warnings"><li v-for="(warning, index) in fit.warnings" :key="index">{{ warningText(warning, locale) }}</li></ul>
  </section>
</template>

<style scoped>
.meta-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.meta-results h3 { margin: 0; font-size: 1rem; }
.meta-table-wrap, .meta-study-table-wrap { overflow-x: auto; margin-top: .75rem; }
.meta-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.meta-table th, .meta-table td { padding: .5rem .65rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.meta-table th:first-child { text-align: left; }
.meta-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: .5rem; margin: 1rem 0; }
.meta-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.meta-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.meta-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.meta-plot-title { margin-top: 1.5rem !important; }
.meta-hint, .meta-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
</style>
