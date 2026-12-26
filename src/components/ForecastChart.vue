<script setup>
// The observed series with the forecast and its intervals (exponential smoothing and ARIMA).
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import ResultFigure from './ResultFigure.vue';
import { forecastSpec } from '../charts/time-series.js';

const props = defineProps({
  plotData: { type: Object, required: true },
  orderName: { type: String, default: '' },
  valueName: { type: String, default: '' },
  title: { type: String, required: true },
  filename: { type: String, required: true },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const finite = (rows, ...keys) => (rows ?? []).filter((row) => keys.every((key) => Number.isFinite(row[key])));
// rStats.js counts the time in periods (1, 1 + 1/12, ...); the figure shows the place in the series: 1, 2, 3 ...
const layers = computed(() => {
  const { history, mean, intervals } = props.plotData.layers;
  const [first, second] = [...(history ?? []), ...(mean ?? [])];
  const step = second?.x - first?.x || 1;
  const placed = (rows) => rows.map((row) => ({ ...row, x: Math.round((row.x - first.x) / step) + 1 }));
  return { history: placed(finite(history, 'x', 'y')), mean: placed(finite(mean, 'x', 'y')), intervals: placed(finite(intervals, 'x', 'lower', 'upper')) };
});
const labels = computed(() => ({ x: props.orderName || t.value('arimaWorksheetOrder'), y: props.valueName || t.value('arimaForecastValue') }));
const spec = computed(() => {
  const data = { ...layers.value, labels: labels.value };
  return (Plot, context) => forecastSpec(Plot, context, data);
});
const table = computed(() => ({ columns: [{ key: 'x', label: labels.value.x }, { key: 'y', label: labels.value.y }], rows: [...layers.value.history, ...layers.value.mean] }));
</script>

<template>
  <ResultFigure :figure-id="filename" shape="wide" :spec="spec" :title="title" :table="table" :locale="locale" host-class="forecast-plot-host" :filename="filename" />
</template>
