<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';

const props = defineProps({
  fit: { type: Object, required: true },
  forecast: { type: Object, required: true },
  plotData: { type: Object, required: true },
  orderName: { type: String, default: '' },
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
    <div class="ets-chart-wrap">
      <svg viewBox="0 0 580 300" role="img" :aria-label="t('etsPlotTitle')" class="ets-chart">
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
    <div class="ets-table-wrap">
      <table class="ets-table ets-forecast-table">
        <thead><tr><th scope="col">{{ t('arimaForecastStep') }}</th><th scope="col">{{ t('estimate') }}</th><th scope="col">{{ t('lowerCI') }}</th><th scope="col">{{ t('upperCI') }}</th></tr></thead>
        <tbody><tr v-for="row in forecastRows" :key="row.step"><td>{{ row.step }}</td><td>{{ fmt(row.mean) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td></tr></tbody>
      </table>
    </div>
    <ul v-if="fit.warnings?.length || forecast.warnings?.length" class="ets-warnings"><li v-for="(warning, index) in [...new Set([...(fit.warnings || []), ...(forecast.warnings || [])])]" :key="index">{{ warning }}</li></ul>
  </section>
</template>

<style scoped>
.ets-results { margin-top: 1.5rem; border-top: 1px solid var(--border, #d8dee8); padding-top: 1.25rem; }
.ets-results h3 { margin: 0; font-size: 1rem; }
.ets-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: .5rem; margin: 1rem 0; }
.ets-stats div { padding: .6rem; background: var(--surface-muted, #f5f7fa); border-radius: .45rem; }
.ets-stats dt { color: var(--muted, #586579); font-size: .76rem; }
.ets-stats dd { margin: .2rem 0 0; font-weight: 650; font-variant-numeric: tabular-nums; }
.ets-section-title { margin-top: 1.5rem !important; }
.ets-hint, .ets-warnings { color: var(--muted, #586579); font-size: .82rem; line-height: 1.5; }
.ets-chart-wrap { max-width: 680px; margin: .5rem auto; }
.ets-chart { display: block; width: 100%; color: var(--text, #243044); }
.ets-chart text { fill: currentColor; font-size: 11px; }
.ets-table-wrap { overflow-x: auto; margin-top: .75rem; }
.ets-table { width: 100%; border-collapse: collapse; font-size: .82rem; font-variant-numeric: tabular-nums; }
.ets-table th, .ets-table td { padding: .55rem .6rem; border-bottom: 1px solid var(--border, #d8dee8); text-align: right; white-space: nowrap; }
.ets-table th:first-child { text-align: left; }
</style>
