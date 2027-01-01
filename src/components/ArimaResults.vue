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
const coefficients = computed(() => props.fit.coef.map((value, index) => ({
  name: props.fit.coefNames[index] || ('Coefficient ' + (index + 1)),
  estimate: value,
  se: Number.isFinite(props.fit.varCoef?.[index]?.[index]) ? Math.sqrt(Math.max(0, props.fit.varCoef[index][index])) : NaN,
})));
const modelLabel = computed(() => {
  const [ar, ma, sar, sma, period, d, D] = props.fit.arma;
  return 'ARIMA(' + ar + ',' + d + ',' + ma + ')' + (sar + D + sma > 0 ? ' (' + sar + ',' + D + ',' + sma + ')[' + period + ']' : '');
});
const traceRows = computed(() => props.fit.trace || []);
const diagnosticWarnings = computed(() => Object.entries(props.diagnostics).flatMap(([name, entry]) => [
  ...(entry?.error ? [name + ': ' + entry.error] : []),
  ...(entry?.value?.warnings || []),
]));
const forecastRows = computed(() => props.forecast.mean.map((mean, index) => ({
  step: index + 1,
  mean,
  lower: props.forecast.lower[index]?.[0],
  upper: props.forecast.upper[index]?.[0],
})));
</script>

<template>
  <section class="arima-results" aria-labelledby="arima-results-title">
    <h3 id="arima-results-title">{{ t('arimaFitSummary') }}</h3>
    <dl class="arima-stats">
      <div><dt>{{ t('arimaModel') }}</dt><dd>{{ modelLabel }}</dd></div>
      <div><dt>{{ t('arimaMethod') }}</dt><dd>{{ fit.method || '—' }}</dd></div>
      <div><dt>{{ t('arimaObservations') }}</dt><dd>{{ fit.nobs }}</dd></div>
      <div><dt>AICc</dt><dd>{{ fmt(fit.aicc) }}</dd></div>
      <div><dt>BIC</dt><dd>{{ fmt(fit.bic) }}</dd></div>
      <div><dt>logLik</dt><dd>{{ fmt(fit.loglik) }}</dd></div>
      <div><dt>{{ t('arimaInnovationVariance') }}</dt><dd>{{ fmt(fit.sigma2) }}</dd></div>
      <div><dt>{{ t('arimaConvergenceCode') }}</dt><dd>{{ fit.code }}</dd></div>
      <div><dt>{{ t('arimaOrder') }}</dt><dd>{{ orderName || t('arimaWorksheetOrder') }}</dd></div>
    </dl>
    <h3 class="arima-section-title">{{ t('arimaCoefficients') }}</h3>
    <div class="arima-table-wrap">
      <table class="arima-table">
        <thead><tr><th scope="col">{{ t('term') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('standardError') }}</th></tr></thead>
        <tbody><tr v-for="row in coefficients" :key="row.name"><th scope="row">{{ row.name }}</th><td>{{ fmt(row.estimate) }}</td><td>{{ fmt(row.se) }}</td></tr></tbody>
      </table>
    </div>
    <section v-if="traceRows.length" class="arima-search-trace">
      <h3 class="arima-section-title">{{ t('arimaSearchTrace') }}</h3>
      <p class="arima-hint">{{ t('arimaModelsTried') }}: {{ traceRows.length }}</p>
      <div class="arima-table-wrap">
        <table class="arima-table arima-trace-table">
          <thead><tr><th scope="col">p,d,q</th><th scope="col">P,D,Q</th><th scope="col">{{ t('arimaConstant') }}</th><th scope="col">{{ t('arimaInformationCriterion') }}</th></tr></thead>
          <tbody><tr v-for="(row, index) in traceRows" :key="index"><td>{{ row.order.join(',') }}</td><td>{{ row.seasonal.join(',') }}</td><td>{{ row.constant ? t('yes') : t('no') }}</td><td>{{ fmt(row.ic) }}</td></tr></tbody>
        </table>
      </div>
    </section>
    <h3 class="arima-section-title">{{ t('arimaForecast') }}</h3>
    <p class="arima-hint">{{ t('arimaPredictionIntervals') }}: {{ forecast.level.join(', ') }}%</p>
    <ForecastChart :plot-data="plotData" :order-name="orderName" :value-name="valueName" :title="t('arimaPlotTitle')" :locale="locale" filename="arima-forecast" />
    <div class="arima-table-wrap">
      <table class="arima-table arima-forecast-table">
        <thead><tr><th scope="col">{{ t('arimaForecastStep') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th></tr></thead>
        <tbody><tr v-for="row in forecastRows" :key="row.step"><td>{{ row.step }}</td><td>{{ fmt(row.mean) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td></tr></tbody>
      </table>
    </div>
    <section class="arima-diagnostics" aria-labelledby="arima-diagnostics-title">
      <h3 class="arima-section-title" id="arima-diagnostics-title">{{ t('etsDiagnostics') }}</h3>
      <div v-if="diagnostics.ljungBox.value" class="arima-stats">
        <div><dt>{{ t('etsLjungBox') }}</dt><dd>{{ fmt(diagnostics.ljungBox.value.statistic) }}</dd></div>
        <div><dt>{{ t('etsDegreesFreedom') }}</dt><dd>{{ diagnostics.ljungBox.value.parameter }}</dd></div>
        <div><dt>{{ t('etsLag') }}</dt><dd>{{ diagnostics.ljungBox.value.lag }}</dd></div>
        <div><dt>p-value</dt><dd>{{ fmt(diagnostics.ljungBox.value.pValue) }}</dd></div>
      </div>
      <p v-else-if="diagnostics.ljungBox.error" class="arima-hint">{{ diagnostics.ljungBox.error }}</p>
      <h4 class="arima-section-title">{{ t('etsAccuracy') }}</h4>
      <dl v-if="diagnostics.accuracy.value" class="arima-stats">
        <div><dt>RMSE</dt><dd>{{ fmt(diagnostics.accuracy.value.training.RMSE) }}</dd></div>
        <div><dt>MAE</dt><dd>{{ fmt(diagnostics.accuracy.value.training.MAE) }}</dd></div>
        <div><dt>MASE</dt><dd>{{ fmt(diagnostics.accuracy.value.training.MASE) }}</dd></div>
        <div><dt>ME</dt><dd>{{ fmt(diagnostics.accuracy.value.training.ME) }}</dd></div>
        <div><dt>MAPE</dt><dd>{{ fmt(diagnostics.accuracy.value.training.MAPE) }}</dd></div>
        <div><dt>ACF1</dt><dd>{{ fmt(diagnostics.accuracy.value.training.ACF1) }}</dd></div>
      </dl>
      <p v-else-if="diagnostics.accuracy.error" class="arima-hint">{{ diagnostics.accuracy.error }}</p>
      <ResultFigure figure-id="residual-correlations" shape="panel" group :count="2" :without="[...COLOURS, 'pointSize']" :locale="locale"><template #default="{ height }">
<div class="arima-diagnostic-charts figure-group">
        <div>
          <h4>{{ t('etsAcf') }}</h4>
          <CorrelogramChart :height="height" v-if="diagnostics.acf.value" :result="diagnostics.acf.value" :title="t('etsAcf')" :locale="locale" filename="residual-acf" />
          <p v-else class="arima-hint">{{ diagnostics.acf.error || '—' }}</p>
        </div>
        <div>
          <h4>{{ t('etsPacf') }}</h4>
          <CorrelogramChart :height="height" v-if="diagnostics.pacf.value" :result="{ ...diagnostics.pacf.value, clim: diagnostics.acf.value?.clim ?? diagnostics.pacf.value.clim }" partial :title="t('etsPacf')" :locale="locale" filename="residual-pacf" />
          <p v-else class="arima-hint">{{ diagnostics.pacf.error || '—' }}</p>
        </div>
      </div>
</template></ResultFigure>
    </section>
    <ul v-if="fit.warnings?.length || forecast.warnings?.length || diagnosticWarnings.length" class="arima-warnings">
      <li v-for="(warning, index) in [...new Set([...(fit.warnings || []), ...(forecast.warnings || []), ...diagnosticWarnings])]" :key="index">{{ warningText(warning, locale) }}</li>
    </ul>
  </section>
</template>

<style scoped>
.arima-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.arima-results h3 { margin: 0; font-size: 1rem; }
.arima-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: .5rem; margin: 1rem 0; }
.arima-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.arima-stats dt { color: var(--muted, #586579); font-size: .875rem; }
.arima-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.arima-section-title { margin-top: 1.5rem !important; }
.arima-hint, .arima-warnings { color: var(--muted, #586579); font-size: .875rem; line-height: 1.5; }
.arima-diagnostics { margin-top: 1.25rem; }
.arima-diagnostics h4 { margin: 1rem 0 .5rem; font-size: .9rem; }
.arima-table-wrap { overflow-x: auto; margin-top: .75rem; }
.arima-table { width: 100%; border-collapse: collapse; font-size: .875rem; font-variant-numeric: tabular-nums; }
.arima-table th, .arima-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.arima-table th:first-child { text-align: left; }
</style>
