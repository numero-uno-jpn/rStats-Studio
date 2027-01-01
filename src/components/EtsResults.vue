<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import CorrelogramChart from './CorrelogramChart.vue';
import ResultFigure from './ResultFigure.vue';
import { COLOURS } from '../charts/figure-look.js';
import ForecastChart from './ForecastChart.vue';
import { warningText } from '../services/engine-warnings.js';

const props = defineProps({
  fit: { type: Object, required: true },
  forecast: { type: Object, required: true },
  plotData: { type: Object, required: true },
  diagnostics: { type: Object, required: true },
  orderName: { type: String, default: '' },
  valueName: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const forecastRows = computed(() => props.forecast.mean.map((mean, index) => ({
  step: index + 1, mean, lower: props.forecast.lower[index]?.[0], upper: props.forecast.upper[index]?.[0],
})));
const parameters = computed(() => {
  const p = props.fit.par || {};
  return Object.entries(p).filter(([, value]) => typeof value === 'number' && Number.isFinite(value))
    .map(([name, value]) => ({ name, value }));
});
const criteria = computed(() => [
  ['AICc', props.fit.aicc], ['AIC', props.fit.aic], ['BIC', props.fit.bic],
  [t.value('etsLogLikelihood'), props.fit.loglik], [t.value('etsSigma2'), props.fit.sigma2],
  [t.value('etsMse'), props.fit.mse], [t.value('etsAmse'), props.fit.amse],
]);
</script>

<template>
  <section class="ets-results" aria-labelledby="ets-results-title">
    <h3 id="ets-results-title">{{ t('etsFitSummary') }}</h3>
    <dl class="ets-stats">
      <div><dt>{{ t('etsModel') }}</dt><dd>{{ fit.method }}</dd></div>
      <div><dt>{{ t('etsObservations') }}</dt><dd>{{ fit.x.filter(Number.isFinite).length }} / {{ fit.x.length }}</dd></div>
      <div><dt>{{ t('etsParametersCount') }}</dt><dd>{{ fit.nParams }}</dd></div>
      <div><dt>{{ t('etsFrequency') }}</dt><dd>{{ fit.spec.m }}</dd></div>
      <div><dt>{{ t('etsOrderVariable') }}</dt><dd>{{ orderName || t('arimaWorksheetOrder') }}</dd></div>
    </dl>
    <h3 class="ets-section-title">{{ t('etsCriteria') }}</h3>
    <dl class="ets-stats ets-criteria">
      <div v-for="[label, value] in criteria" :key="label"><dt>{{ label }}</dt><dd>{{ fmt(value) }}</dd></div>
    </dl>
    <h3 class="ets-section-title">{{ t('etsParameters') }}</h3>
    <div class="ets-table-wrap">
      <table class="ets-table">
        <thead><tr><th scope="col">{{ t('term') }}</th><th scope="col">{{ t('estimate') }}</th></tr></thead>
        <tbody><tr v-for="row in parameters" :key="row.name"><th scope="row">{{ row.name }}</th><td>{{ fmt(row.value) }}</td></tr></tbody>
      </table>
    </div>
    <h3 class="ets-section-title">{{ t('etsForecast') }}</h3>
    <p class="ets-hint">{{ t('etsPredictionIntervals') }}: {{ forecast.level.join(', ') }}%</p>
    <ForecastChart :plot-data="plotData" :order-name="orderName" :value-name="valueName" :title="t('etsPlotTitle')" :locale="locale" filename="ets-forecast" />
    <div class="ets-table-wrap">
      <table class="ets-table ets-forecast-table">
        <thead><tr><th scope="col">{{ t('arimaForecastStep') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th></tr></thead>
        <tbody><tr v-for="row in forecastRows" :key="row.step"><td>{{ row.step }}</td><td>{{ fmt(row.mean) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td></tr></tbody>
      </table>
    </div>
    <section class="ets-diagnostics" aria-labelledby="ets-diagnostics-title">
      <h3 id="ets-diagnostics-title" class="ets-section-title">{{ t('etsDiagnostics') }}</h3>
      <p class="ets-hint">{{ t('etsDiagnosticsHint') }}</p>
      <div class="ets-stats">
        <div><dt>{{ t('etsLjungBox') }}</dt><dd>{{ fmt(diagnostics.ljungBox.statistic) }}</dd></div>
        <div><dt>{{ t('etsLjungBoxDf') }}</dt><dd>{{ fmt(diagnostics.ljungBox.parameter) }}</dd></div>
        <div><dt>{{ t('etsLjungBoxP') }}</dt><dd>{{ fmt(diagnostics.ljungBox.pValue) }}</dd></div>
        <div><dt>{{ t('etsLjungBoxLag') }}</dt><dd>{{ diagnostics.ljungBox.lag }}</dd></div>
      </div>
      <h4>{{ t('etsAccuracy') }}</h4>
      <dl class="ets-stats ets-criteria">
        <div><dt>ME</dt><dd>{{ fmt(diagnostics.accuracy.training.ME) }}</dd></div>
        <div><dt>RMSE</dt><dd>{{ fmt(diagnostics.accuracy.training.RMSE) }}</dd></div>
        <div><dt>MAE</dt><dd>{{ fmt(diagnostics.accuracy.training.MAE) }}</dd></div>
        <div><dt>MAPE</dt><dd>{{ fmt(diagnostics.accuracy.training.MAPE) }}%</dd></div>
        <div><dt>MASE</dt><dd>{{ fmt(diagnostics.accuracy.training.MASE) }}</dd></div>
        <div><dt>ACF1</dt><dd>{{ fmt(diagnostics.accuracy.training.ACF1) }}</dd></div>
      </dl>
      <ResultFigure figure-id="residual-correlations" shape="panel" group :count="2" :without="[...COLOURS, 'pointSize']" :locale="locale"><template #default="{ height }">
<div class="ets-diagnostic-charts figure-group">
        <div><h4>{{ t('etsAcf') }}</h4><CorrelogramChart :height="height" :result="diagnostics.acf" :title="t('etsAcf')" :locale="locale" filename="residual-acf" /></div>
        <div><h4>{{ t('etsPacf') }}</h4><CorrelogramChart :height="height" :result="{ ...diagnostics.pacf, clim: diagnostics.acf.clim }" partial :title="t('etsPacf')" :locale="locale" filename="residual-pacf" /></div>
      </div>
</template></ResultFigure>
      <ul v-if="diagnostics.ljungBox.warnings?.length || diagnostics.acf.warnings?.length || diagnostics.pacf.warnings?.length" class="ets-warnings">
        <li v-for="(warning, index) in [...new Set([...(diagnostics.ljungBox.warnings || []), ...(diagnostics.acf.warnings || []), ...(diagnostics.pacf.warnings || [])])]" :key="index">{{ warningText(warning, locale) }}</li>
      </ul>
    </section>
    <ul v-if="fit.warnings?.length || forecast.warnings?.length" class="ets-warnings"><li v-for="(warning, index) in [...new Set([...(fit.warnings || []), ...(forecast.warnings || [])])]" :key="index">{{ warningText(warning, locale) }}</li></ul>
  </section>
</template>

<style scoped>
.ets-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.ets-results h3 { margin: 0; font-size: 1rem; }
.ets-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: .5rem; margin: 1rem 0; }
.ets-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.ets-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.ets-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.ets-section-title { margin-top: 1.5rem !important; }
.ets-hint, .ets-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.ets-table-wrap { overflow-x: auto; margin-top: .75rem; }
.ets-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.ets-diagnostic-charts h4 { margin:.5rem 0; font-size:.9rem; }
.ets-table th, .ets-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.ets-table th:first-child { text-align: left; }
</style>
