<script setup>
import { computed } from 'vue';
import { methodName, modelName } from '../analyses/forecast-comparison/table.js';
import { createTranslator } from '../i18n/messages.js';
import { warningTexts } from '../services/engine-warnings.js';
const props = defineProps({
  result: { type: Object, required: true },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits:4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const accuracyRows = computed(() => props.result.methods.flatMap((method) =>
  method.accuracyByHorizon.map((row) => ({ ...row, method:method.id }))));
const forecastRows = computed(() => props.result.methods.flatMap((method) => method.forecast
  ? method.forecast.mean.map((mean, index) => ({
      method:method.id, horizon:index + 1, mean,
      lower:method.forecast.lower?.[index]?.[0], upper:method.forecast.upper?.[index]?.[0],
    }))
  : []));
const bestByHorizon = computed(() => {
  const best = {};
  for (const row of accuracyRows.value) {
    if (Number.isFinite(row.RMSE) && (!best[row.horizon] || row.RMSE < best[row.horizon].RMSE)) best[row.horizon] = row;
  }
  return best;
});
const availableMethods = computed(() => props.result.methods.filter((method) => method.status === 'ok').length);
</script>
<template>
  <section class="forecast-comparison-results" aria-labelledby="forecast-comparison-title">
    <h3 id="forecast-comparison-title">{{ t('forecast-comparison') }}</h3>
    <dl class="forecast-comparison-stats">
      <div><dt>{{ t('tscvInitialWindow') }}</dt><dd>{{ result.initialWindow }}</dd></div>
      <div><dt>{{ t('etsForecastHorizon') }}</dt><dd>{{ result.horizon }}</dd></div>
      <div><dt>{{ t('etsFrequency') }}</dt><dd>{{ result.frequency }}</dd></div>
      <div><dt>{{ t('forecastCompareReference') }}</dt><dd>{{ methodName(result.reference, locale) }}</dd></div>
      <div><dt>{{ t('forecastCompareStatus') }}</dt><dd>{{ availableMethods }} / {{ result.methods.length }}</dd></div>
      <div><dt>{{ t('arimaForecastLevel') }}</dt><dd>{{ result.level }}%</dd></div>
    </dl>
    <p class="forecast-comparison-hint">{{ t('forecastCompareHint') }}</p>
    <h4>{{ t('forecastCompareAccuracy') }}</h4>
    <div class="forecast-comparison-table-wrap">
      <table class="forecast-comparison-table forecast-accuracy-table">
        <thead><tr><th>{{ t('method') }}</th><th>{{ t('etsForecastHorizon') }}</th><th>N</th><th>RMSE</th><th>MAE</th><th>MASE</th><th>MAPE (%)</th><th>{{ t('forecastCompareDmStatistic') }}</th><th>{{ t('forecastComparePValue') }}</th><th>{{ t('forecastCompareDmStatus') }}</th><th>{{ t('forecastCompareBest') }}</th></tr></thead>
        <tbody>
          <tr v-for="row in accuracyRows" :key="row.method + '-' + row.horizon">
            <th scope="row">{{ methodName(row.method, locale) }}</th><td>{{ row.horizon }}</td><td>{{ row.n }}</td>
            <td>{{ fmt(row.RMSE) }}</td><td>{{ fmt(row.MAE) }}</td><td>{{ fmt(row.MASE) }}</td><td>{{ fmt(row.MAPE) }}</td>
            <td>{{ fmt(row.dm?.statistic) }}</td><td>{{ fmt(row.dm?.pValue) }}</td><td>{{ row.dmError || (row.method === result.reference ? t('forecastCompareReference') : '—') }}</td>
            <td>{{ bestByHorizon[row.horizon]?.method === row.method ? t('yes') : '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="result.methods.some(method => method.forecast && !method.intervalsAvailable)" class="forecast-comparison-hint">{{ t('forecastCompareCrostonIntervals') }}</p>
    <h4>{{ t('forecastCompareForecasts') }}</h4>
    <div class="forecast-comparison-table-wrap">
      <table class="forecast-comparison-table forecast-future-table">
        <thead><tr><th>{{ t('method') }}</th><th>{{ t('arimaForecastStep') }}</th><th>{{ t('arimaForecastValue') }}</th><th>{{ t('lowerCI') }}</th><th>{{ t('upperCI') }}</th></tr></thead>
        <tbody><tr v-for="row in forecastRows" :key="row.method + '-' + row.horizon" :data-method="row.method"><th scope="row">{{ methodName(row.method, locale) }}</th><td>{{ row.horizon }}</td><td>{{ fmt(row.mean) }}</td><td>{{ fmt(row.lower) }}</td><td>{{ fmt(row.upper) }}</td></tr></tbody>
      </table>
    </div>
    <h4>{{ t('forecastCompareStatus') }}</h4>
    <ul class="forecast-comparison-status">
      <li v-for="method in result.methods" :key="method.id"><strong>{{ methodName(method.id, locale) }}</strong><span v-if="modelName(method)"> — {{ modelName(method) }}</span>
        <span>{{ method.status === 'ok' ? t('yes') : t('forecastCompareUnavailable') }}</span>
        <span v-if="method.error"> — {{ method.error }}</span>
        <span v-if="method.warnings?.length"> — {{ warningTexts(method.warnings, locale).join('; ') }}</span>
      </li>
    </ul>
    <p class="forecast-comparison-hint">{{ t('forecastCompareDmHint') }}</p>
  </section>
</template>
<style scoped>
.forecast-comparison-results { margin-top:1.5rem; border-top:1px solid var(--border,#d8dee8); padding-top:1.25rem; }
.forecast-comparison-results h3 { margin:0; font-size:1rem; }
.forecast-comparison-results h4 { margin:1.25rem 0 .5rem; font-size:.9rem; }
.forecast-comparison-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:.5rem; margin:1rem 0; }
.forecast-comparison-stats div { padding:.6rem; background:var(--surface-muted,#f5f7fa); border-radius:.45rem; }
.forecast-comparison-stats dt { color:var(--muted,#586579); font-size:.875rem; }
.forecast-comparison-stats dd { margin:.2rem 0 0; font-weight:650; font-variant-numeric:tabular-nums; }
.forecast-comparison-hint { color:var(--muted,#586579); font-size:.875rem; line-height:1.5; }
.forecast-comparison-table-wrap { overflow-x:auto; margin-top:.75rem; }
.forecast-comparison-table { width:100%; border-collapse:collapse; font-size:.875rem; font-variant-numeric:tabular-nums; }
.forecast-comparison-table th,.forecast-comparison-table td { padding:.55rem .6rem; border-bottom:1px solid var(--border,#d8dee8); text-align:right; white-space:nowrap; }
.forecast-comparison-table th:first-child { text-align:left; }
.forecast-comparison-table small { display:block; color:var(--muted,#586579); font-size:.875rem; font-weight:400; }
.forecast-comparison-status { padding-left:1.2rem; font-size:.875rem; line-height:1.7; }
</style>
