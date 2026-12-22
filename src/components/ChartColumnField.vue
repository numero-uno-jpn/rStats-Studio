<script setup>
// A column of a chart: the picker of the analysis settings (names with a mini histogram, details behind the ⓘ), without the
// summary below it, since the chart itself shows the data.
import AnalysisVariablePicker from './AnalysisVariablePicker.vue';

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  modelValue: { type: String, default: '' },
  variables: { type: Array, required: true },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  empty: { type: String, default: '' }, // the words for no column, where there may be none
});
defineEmits(['update:modelValue']);
</script>

<template>
  <div class="chart-column-field">
    <label :for="id">{{ label }}</label>
    <AnalysisVariablePicker :id="id" :model-value="modelValue" :variables="variables" :dataset="dataset" :locale="locale" :allow-empty="Boolean(empty)" :empty-label="empty" :preview="false" @update:model-value="$emit('update:modelValue', $event)" />
  </div>
</template>

<style scoped>
.chart-column-field { flex: 1 1 180px; min-width: 150px; }
.chart-controls .chart-column-field label { display: block; min-width: 0; margin: 0 0 4px; color: var(--muted); font-size: 14px; }
</style>
