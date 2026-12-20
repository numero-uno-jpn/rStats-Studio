<script setup>
// The chart builder's settings, drawn from their definitions (charts/chart-options.js): "how to draw" for the chart
// type and "appearance" for every type, each a section that folds. Fields that do not apply are not shown.
import { computed } from 'vue';
import { chartOptionMessages } from '../i18n/app-copy.js';
import { SCALE_LABELS, chartOptionSections, defaultChartOptions } from '../charts/chart-options.js';

const props = defineProps({
  // { kind, hasGroup, numericX }
  context: { type: Object, required: true },
  modelValue: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  t: { type: Function, required: true },
});
const emit = defineEmits(['update:modelValue']);
const copy = computed(() => chartOptionMessages[props.locale] || chartOptionMessages.en);
const sections = computed(() => chartOptionSections(props.context, props.modelValue));
const label = (field) => (field.appLabel ? props.t(field.appLabel) : copy.value[field.label]);
const choiceLabel = (field, choice) => (field.key.endsWith('Scale') ? props.t(SCALE_LABELS[choice]) : copy.value[`${field.label}.${choice}`]);
const id = (field) => 'chart-option-' + field.key;

function set(field, raw) {
  let value = raw;
  if (field.type === 'number') value = raw === '' || raw === null ? null : Number(raw);
  if (field.type === 'range') value = Number(raw);
  emit('update:modelValue', { ...props.modelValue, [field.key]: value });
}
function reset() {
  emit('update:modelValue', defaultChartOptions());
}
</script>

<template>
  <aside class="chart-options" :aria-label="copy.panel">
    <details v-for="section in sections" :key="section.id" class="chart-options-section" open>
      <summary>{{ copy[section.id] }}</summary>
      <div class="chart-options-fields">
        <template v-for="field in section.fields" :key="field.key">
          <label v-if="field.type === 'checkbox'" class="chart-options-check" :for="id(field)">
            <input :id="id(field)" type="checkbox" :checked="modelValue[field.key]" @change="set(field, $event.target.checked)">
            <span>{{ label(field) }}</span>
          </label>
          <div v-else class="chart-options-field">
            <span><label :for="id(field)">{{ label(field) }}</label><output v-if="field.type === 'range'" :for="id(field)">{{ modelValue[field.key] }}</output></span>
            <select v-if="field.type === 'column'" :id="id(field)" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
              <option value="">{{ t('none') }}</option>
              <option v-for="column in context.numericColumns || []" :key="column.id" :value="column.id">{{ column.label }}</option>
            </select>
            <select v-else-if="field.type === 'select'" :id="id(field)" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
              <option v-for="choice in field.choices" :key="choice" :value="choice">{{ choiceLabel(field, choice) }}</option>
            </select>
            <input v-else-if="field.type === 'range'" :id="id(field)" type="range" :min="field.min" :max="field.max" :step="field.step" :value="modelValue[field.key]" @input="set(field, $event.target.value)">
            <input v-else-if="field.type === 'number'" :id="id(field)" type="number" step="any" :placeholder="copy.auto" :value="modelValue[field.key] ?? ''" @change="set(field, $event.target.value)">
            <input v-else :id="id(field)" type="text" :placeholder="copy.auto" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
          </div>
        </template>
      </div>
    </details>
    <button type="button" class="ui-button ui-button--text chart-options-reset" @click="reset">{{ copy.reset }}</button>
  </aside>
</template>

<style scoped>
.chart-options { display: grid; gap: 10px; align-content: start; min-width: 0; font-size: 14px; }
.chart-options-section { border-bottom: 1px solid var(--line); padding-bottom: 8px; }
.chart-options-section > summary { cursor: pointer; padding: 4px 0; font-weight: 700; }
.chart-options-fields { display: grid; gap: 10px; padding-top: 6px; }
.chart-options-field { display: grid; gap: 4px; }
.chart-options-field > span { display: flex; justify-content: space-between; gap: 8px; color: var(--theme-text-secondary); }
.chart-options-field output { color: var(--theme-text-primary); font-variant-numeric: tabular-nums; }
.chart-options-field select, .chart-options-field input[type="text"], .chart-options-field input[type="number"] {
  min-width: 0; min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit;
}
.chart-options-field input[type="range"] { width: 100%; accent-color: var(--theme-brand-primary); }
.chart-options-check { display: flex; align-items: center; gap: 8px; }
.chart-options-reset { justify-self: start; }
</style>
