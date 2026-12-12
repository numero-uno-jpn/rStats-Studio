<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  fit: { type: Object, required: true },
  forecast: { type: Object, required: true },
  plotData: { type: Object, required: true },
  diagnostics: { type: Object, required: true },
  orderName: { type: String, default: '' },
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
const [ar, ma, sar, sma, period, d, D] = props.fit.arma;
const modelLabel = computed(() => 'ARIMA(' + ar + ',' + d + ',' + ma + ')' + (sar + D + sma > 0 ? ' (' + sar + ',' + D + ',' + sma + ')[' + period + ']' : ''));
const traceRows = computed(() => props.fit.trace || []);
const diagnosticWarnings = computed(() => Object.entries(props.diagnostics).flatMap(([name, entry]) => [
  ...(entry?.error ? [name + ': ' + entry.error] : []),
  ...(entry?.value?.warnings || []),
]));
const diagnosticBars = (entry) => {
  const values = entry?.value?.acf || [];
  const bars = values.slice(entry?.value?.type === 'partial' ? 0 : 1);
  return bars.flatMap((value, index) => Number.isFinite(value) ? [{
    lag:index + 1, value, x:24 + index * (450 / Math.max(1, bars.length)),
    y:value >= 0 ? 76 - value * 58 : 76,
    height:Math.abs(value) * 58,
    width:Math.max(3, 350 / Math.max(1, bars.length)),
  }] : []);
};
const acfBars = computed(() => diagnosticBars(props.diagnostics.acf?.value));
const pacfBars = computed(() => diagnosticBars(props.diagnostics.pacf?.value));
const forecastRows = computed(() => props.forecast.mean.map((mean, index) => ({
  step: index + 1,
  mean,
  lower: props.forecast.lower[index]?.[0],
  upper: props.forecast.upper[index]?.[0],
})));
const chart = computed(() => {
  const history = props.plotData.layers.history.filter((row) => Number.isFinite(row.x) && Number.isFinite(row.y));
  const means = props.plotData.layers.mean.filter((row) => Number.isFinite(row.x) && Number.isFinite(row.y));
  const intervals = props.plotData.layers.intervals.filter((row) => Number.isFinite(row.lower) && Number.isFinite(row.upper));
  const allX = [...history.map((row) => row.x), ...means.map((row) => row.x)];
  const allY = [...history.map((row) => row.y), ...intervals.flatMap((row) => [row.lower, row.upper])];
  let minX = allX.length ? Math.min(...allX) : 0, maxX = allX.length ? Math.max(...allX) : 1;
  let minY = allY.length ? Math.min(...allY) : 0, maxY = allY.length ? Math.max(...allY) : 1;
  if (maxX - minX < 1e-12) maxX = minX + 1;
  if (maxY - minY < 1e-12) { minY -= 1; maxY += 1; }
  const x = (v) => 48 + 500 * (v - minX) / (maxX - minX);
  const y = (v) => 250 - 205 * (v - minY) / (maxY - minY);
  const historyPoints = history.map((row) => ({ x: x(row.x), y: y(row.y) }));
  const meanPoints = means.map((row) => ({ x: x(row.x), y: y(row.y) }));
  const intervalPoints = intervals.map((row) => ({ x: x(row.x), low: y(row.lower), high: y(row.upper) }));
  return { historyPoints, meanPoints, intervalPoints,
    historyPath: historyPoints.map((point) => point.x + ',' + point.y).join(' '),
    forecastPath: [...historyPoints.slice(-1), ...meanPoints].map((point) => point.x + ',' + point.y).join(' ') };
});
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
    <div class="arima-chart-wrap">
      <svg viewBox="0 0 580 300" role="img" :aria-label="t('arimaPlotTitle')" class="arima-chart">
        <line x1="44" y1="250" x2="548" y2="250" stroke="currentColor" stroke-width="1" />
        <line x1="44" y1="30" x2="44" y2="250" stroke="currentColor" stroke-width="1" />
        <text x="296" y="289" text-anchor="middle">{{ t('arimaForecastStep') }}</text>
        <text x="12" y="140" text-anchor="middle" transform="rotate(-90 12 140)">{{ t('arimaForecastValue') }}</text>
        <polyline :points="chart.historyPath" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".65" />
        <polyline :points="chart.forecastPath" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="6 3" />
        <g v-for="(point, index) in chart.intervalPoints" :key="index"><line :x1="point.x" :x2="point.x" :y1="point.low" :y2="point.high" stroke="currentColor" stroke-width="1.4" /></g>
        <g v-for="(point, index) in chart.meanPoints" :key="index"><circle :cx="point.x" :cy="point.y" r="4" fill="currentColor"><title>{{ index + 1 }}: {{ fmt(forecast.mean[index]) }}</title></circle></g>
      </svg>
    </div>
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
      <div class="arima-diagnostic-charts">
        <div>
          <h4>{{ t('etsAcf') }}</h4>
          <svg v-if="acfBars.length" class="arima-diagnostic-chart" viewBox="0 0 500 150" role="img" :aria-label="t('etsAcf')">
            <line x1="18" y1="76" x2="482" y2="76" stroke="currentColor" />
            <line v-if="diagnostics.acf.value" x1="18" x2="482" :y1="76 - diagnostics.acf.value.clim * 58" :y2="76 - diagnostics.acf.value.clim * 58" stroke="currentColor" stroke-dasharray="4 3" opacity=".5" />
            <line v-if="diagnostics.acf.value" x1="18" x2="482" :y1="76 + diagnostics.acf.value.clim * 58" :y2="76 + diagnostics.acf.value.clim * 58" stroke="currentColor" stroke-dasharray="4 3" opacity=".5" />
            <rect v-for="bar in acfBars" :key="bar.lag" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" fill="currentColor"><title>{{ bar.lag }}: {{ fmt(bar.value) }}</title></rect>
          </svg>
          <p v-else class="arima-hint">{{ diagnostics.acf.error || '—' }}</p>
        </div>
        <div>
          <h4>{{ t('etsPacf') }}</h4>
          <svg v-if="pacfBars.length" class="arima-diagnostic-chart" viewBox="0 0 500 150" role="img" :aria-label="t('etsPacf')">
            <line x1="18" y1="76" x2="482" y2="76" stroke="currentColor" />
            <line v-if="diagnostics.pacf.value" x1="18" x2="482" :y1="76 - diagnostics.pacf.value.clim * 58" :y2="76 - diagnostics.pacf.value.clim * 58" stroke="currentColor" stroke-dasharray="4 3" opacity=".5" />
            <line v-if="diagnostics.pacf.value" x1="18" x2="482" :y1="76 + diagnostics.pacf.value.clim * 58" :y2="76 + diagnostics.pacf.value.clim * 58" stroke="currentColor" stroke-dasharray="4 3" opacity=".5" />
            <rect v-for="bar in pacfBars" :key="bar.lag" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" fill="currentColor"><title>{{ bar.lag }}: {{ fmt(bar.value) }}</title></rect>
          </svg>
          <p v-else class="arima-hint">{{ diagnostics.pacf.error || '—' }}</p>
        </div>
      </div>
    </section>
    <ul v-if="fit.warnings?.length || forecast.warnings?.length || diagnosticWarnings.length" class="arima-warnings">
      <li v-for="(warning, index) in [...new Set([...(fit.warnings || []), ...(forecast.warnings || []), ...diagnosticWarnings])]" :key="index">{{ warning }}</li>
    </ul>
  </section>
</template>

<style scoped>
.arima-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.arima-results h3 { margin: 0; font-size: 1rem; }
.arima-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: .5rem; margin: 1rem 0; }
.arima-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.arima-stats dt { color: var(--muted, #586579); font-size: .76rem; }
.arima-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.arima-section-title { margin-top: 1.5rem !important; }
.arima-hint, .arima-warnings { color: var(--muted, #586579); font-size: .82rem; line-height: 1.5; }
.arima-chart-wrap { max-width: 680px; margin: .5rem auto; }
.arima-chart { display: block; width: 100%; color: var(--text, #243044); }
.arima-diagnostics { margin-top: 1.25rem; }
.arima-diagnostics h4 { margin: 1rem 0 .5rem; font-size: .9rem; }
.arima-diagnostic-charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-top: .75rem; }
.arima-diagnostic-chart { display: block; width: 100%; height: auto; color: var(--text, #243044); }
.arima-diagnostic-chart rect { opacity: .72; }
.arima-chart text { fill: currentColor; font-size: 11px; }
.arima-table-wrap { overflow-x: auto; margin-top: .75rem; }
.arima-table { width: 100%; border-collapse: collapse; font-size: .82rem; font-variant-numeric: tabular-nums; }
.arima-table th, .arima-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.arima-table th:first-child { text-align: left; }
</style>
