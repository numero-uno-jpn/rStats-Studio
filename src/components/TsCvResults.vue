<script setup>
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
const props = defineProps({
  accuracy: { type: Array, required: true },
  errors: { type: Array, required: true },
  initialWindow: { type: Number, required: true },
  horizon: { type: Number, required: true },
  model: { type: String, required: true },
  family: { type: String, default: 'ets' },
  mode: { type: String, default: 'manual' },
  orderName: { type: String, default: '' },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const modelLabel = computed(() => props.family === 'arima' && props.mode === 'auto' ? t.value('tscvAutomaticArima') + ' · ' + props.model : props.model);
const nf = computed(() => new Intl.NumberFormat(props.locale, { maximumFractionDigits:4 }));
const fmt = (value) => Number.isFinite(value) ? nf.value.format(value) : '—';
const chart = computed(() => {
  const max = Math.max(1e-12, ...props.accuracy.map((row) => row.RMSE).filter(Number.isFinite));
  return props.accuracy.map((row, index) => ({
    horizon:row.horizon, x:34 + index * (450 / Math.max(1, props.accuracy.length)),
    y:142 - (Number.isFinite(row.RMSE) ? row.RMSE / max * 112 : 0),
    height:Number.isFinite(row.RMSE) ? row.RMSE / max * 112 : 0,
    width:Math.max(4, 350 / Math.max(1, props.accuracy.length)),
  }));
});
const validForecasts = computed(() => props.errors.flat().filter(Number.isFinite).length);
</script>

<template>
  <section class="tscv-results" aria-labelledby="tscv-results-title">
    <h3 id="tscv-results-title">{{ t('tscvResultsTitle') }}</h3>
    <dl class="tscv-stats">
      <div><dt>{{ t('etsModel') }}</dt><dd>{{ modelLabel }}</dd></div>
      <div><dt>{{ t('tscvInitialWindow') }}</dt><dd>{{ initialWindow }}</dd></div>
      <div><dt>{{ t('etsForecastHorizon') }}</dt><dd>{{ horizon }}</dd></div>
      <div><dt>{{ t('tscvValidForecasts') }}</dt><dd>{{ validForecasts }}</dd></div>
      <div><dt>{{ t('etsOrderVariable') }}</dt><dd>{{ orderName || t('arimaWorksheetOrder') }}</dd></div>
    </dl>
    <p class="tscv-hint">{{ t('tscvResultsHint') }}</p>
    <h4>{{ t('tscvRmseByHorizon') }}</h4>
    <div class="tscv-chart-wrap">
      <svg viewBox="0 0 520 170" role="img" :aria-label="t('tscvRmseByHorizon')" class="tscv-chart">
        <line x1="20" y1="142" x2="500" y2="142" stroke="currentColor" opacity=".55"/>
        <rect v-for="bar in chart" :key="bar.horizon" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" fill="currentColor" opacity=".75"><title>{{ t('etsForecastHorizon') }} {{ bar.horizon }}: {{ fmt(accuracy[bar.horizon - 1].RMSE) }}</title></rect>
        <g v-for="bar in chart" :key="'label-'+bar.horizon"><text :x="bar.x + bar.width/2" y="158" text-anchor="middle">{{ bar.horizon }}</text></g>
      </svg>
    </div>
    <div class="tscv-table-wrap">
      <table class="tscv-table">
        <thead><tr><th>{{ t('etsForecastHorizon') }}</th><th>N</th><th>ME</th><th>RMSE</th><th>MAE</th><th>MAPE (%)</th><th>MASE</th></tr></thead>
        <tbody>
          <tr v-for="row in accuracy" :key="row.horizon">
            <th scope="row">{{ row.horizon }}</th><td>{{ row.n }}</td><td>{{ fmt(row.ME) }}</td><td>{{ fmt(row.RMSE) }}</td><td>{{ fmt(row.MAE) }}</td><td>{{ fmt(row.MAPE) }}</td><td>{{ fmt(row.MASE) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="tscv-hint">{{ t('tscvMethodHint') }}</p>
  </section>
</template>

<style scoped>
.tscv-results { margin-top:1.5rem; border-top:1px solid var(--border,#d8dee8); padding-top:1.25rem; }
.tscv-results h3 { margin:0; font-size:1rem; }
.tscv-results h4 { margin:1.25rem 0 .5rem; font-size:.9rem; }
.tscv-stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:.5rem; margin:1rem 0; }
.tscv-stats div { padding:.6rem; background:var(--surface-muted,#f5f7fa); border-radius:.45rem; }
.tscv-stats dt { color:var(--muted,#586579); font-size:.875rem; }
.tscv-stats dd { margin:.2rem 0 0; font-weight:650; font-variant-numeric:tabular-nums; }
.tscv-hint { color:var(--muted,#586579); font-size:.875rem; line-height:1.5; }
.tscv-chart-wrap { max-width:680px; margin:.5rem auto; }
.tscv-chart { display:block; width:100%; color:var(--text,#243044); }
.tscv-chart text { fill:currentColor; font-size:14px; }
.tscv-table-wrap { overflow-x:auto; margin-top:.75rem; }
.tscv-table { width:100%; border-collapse:collapse; font-size:.875rem; font-variant-numeric:tabular-nums; }
.tscv-table th,.tscv-table td { padding:.55rem .6rem; border-bottom:1px solid var(--border,#d8dee8); text-align:right; white-space:nowrap; }
.tscv-table th:first-child { text-align:left; }
</style>
