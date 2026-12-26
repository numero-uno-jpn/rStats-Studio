<script setup>
// The (partial) autocorrelations of the residuals with their limits, as rStats.js acf() and pacf() give them.
import { computed } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import PlotChart from './PlotChart.vue';
import { correlogramSpec } from '../charts/time-series.js';

const props = defineProps({
  // { acf, clim, type }: the autocorrelations start at lag 0, the partial ones at lag 1.
  result: { type: Object, required: true },
  title: { type: String, required: true },
  filename: { type: String, required: true },
  partial: { type: Boolean, default: false },
  height: { type: Number, default: 230 },
  locale: { type: String, default: 'en' },
});
const t = computed(() => createTranslator(props.locale));
const bars = computed(() => props.result.acf.slice(props.partial ? 0 : 1).map((value, index) => ({ lag: index + 1, value })).filter(({ value }) => Number.isFinite(value)));
const labels = computed(() => ({ x: t.value('lag'), y: props.title }));
const spec = computed(() => {
  const data = { bars: bars.value, limit: props.result.clim, labels: labels.value };
  return (Plot, context) => correlogramSpec(Plot, context, data);
});
const table = computed(() => ({ columns: [{ key: 'lag', label: labels.value.x }, { key: 'value', label: labels.value.y }], rows: bars.value }));
</script>

<template>
  <PlotChart :spec="spec" :title="title" :table="table" :locale="locale" :height="height" host-class="correlogram-plot-host" :filename="filename" />
</template>
