<script setup>
// The chart builder's settings, drawn from their definitions (charts/chart-options.js): "how to draw" for the chart
// type and "appearance" for every type, each a section that folds. Fields that do not apply are not shown.
import { computed } from 'vue';
import { chartOptionMessages } from '../i18n/app-copy.js';
import { SCALE_LABELS, chartOptionSections, defaultChartOptions } from '../charts/chart-options.js';
import { movePaletteColor, paletteBaseColors, paletteColors } from '../charts/palettes.js';
import { contrastRatio } from '../charts/theme-colors.js';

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
// On a narrow screen the sections start closed (the chart stays in view above them; open the one you need).
const startOpen = typeof window === 'undefined' || !window.matchMedia?.('(max-width: 900px)').matches;
const label = (field) => (field.appLabel ? props.t(field.appLabel) : copy.value[field.label]);
const choiceLabel = (field, choice) => (field.key.endsWith('Scale') ? props.t(SCALE_LABELS[choice]) : copy.value[`${field.label}.${choice}`] ?? choice);
const id = (field) => 'chart-option-' + field.key;

function set(field, raw) {
  let value = raw;
  if (field.type === 'number') value = raw === '' || raw === null ? null : Number(raw);
  if (field.type === 'range') value = Number(raw);
  emit('update:modelValue', { ...props.modelValue, [field.key]: value });
}
// The palette as shown: in the user's order, from the theme's colours (context.colors) where it needs them.
const paletteOptions = computed(() => ({ series: props.context.colors?.series, base: props.modelValue.gradientBase || props.context.colors?.categorical || '#1d4ed8', background: props.context.colors?.background }));
const swatches = computed(() => paletteColors(props.modelValue.palette, { ...paletteOptions.value, order: props.modelValue.paletteOrder }));
const lowContrast = computed(() => {
  const background = props.context.colors?.background;
  return Boolean(background) && swatches.value.some((colour) => contrastRatio(colour, background) < 3);
});
let dragIndex = null;
function choosePalette(id) {
  emit('update:modelValue', { ...props.modelValue, palette: id, paletteOrder: null });
}
function moveSwatch(from, to) {
  const length = paletteBaseColors(props.modelValue.palette, paletteOptions.value).length;
  emit('update:modelValue', { ...props.modelValue, paletteOrder: movePaletteColor(props.modelValue.paletteOrder, length, from, to) });
}
function onSwatchKey(event, index) {
  const to = { ArrowLeft: index - 1, ArrowRight: index + 1 }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  if (to < 0 || to >= swatches.value.length) return;
  moveSwatch(index, to);
  void Promise.resolve().then(() => document.getElementById('chart-palette-swatch-' + to)?.focus());
}
function setGradientBase(value) {
  emit('update:modelValue', { ...props.modelValue, gradientBase: value, paletteOrder: null });
}
function reset() {
  emit('update:modelValue', defaultChartOptions());
}
</script>

<template>
  <aside class="chart-options" :aria-label="copy.panel">
    <details v-for="section in sections" :key="section.id" class="chart-options-section" :open="startOpen">
      <summary>{{ copy[section.id] }}</summary>
      <div class="chart-options-fields">
        <template v-for="field in section.fields" :key="field.key">
          <div v-if="field.type === 'palette'" class="chart-options-field chart-palette">
            <span><label :for="id(field)">{{ label(field) }}</label></span>
            <select :id="id(field)" :value="modelValue.palette" @change="choosePalette($event.target.value)">
              <option v-for="choice in field.choices" :key="choice" :value="choice">{{ copy['palette.' + choice] }}</option>
            </select>
            <ol class="chart-palette-swatches" :aria-label="copy.paletteOrder">
              <li v-for="(colour, index) in swatches" :key="colour + index">
                <button :id="'chart-palette-swatch-' + index" type="button" class="chart-palette-swatch" draggable="true" :style="{ background: colour }"
                  :aria-label="copy.paletteSwatch.replace('{n}', index + 1).replace('{colour}', colour)" :title="colour"
                  @dragstart="dragIndex = index" @dragover.prevent @drop.prevent="dragIndex !== null && moveSwatch(dragIndex, index); dragIndex = null" @keydown="onSwatchKey($event, index)"></button>
              </li>
            </ol>
            <small class="chart-palette-hint">{{ copy.paletteHint }}</small>
            <small v-if="lowContrast" class="chart-palette-warning">{{ copy.paletteLowContrast }}</small>
            <span v-if="modelValue.palette === 'gradient'" class="chart-palette-base"><label for="chart-option-gradientBase">{{ copy.gradientBase }}</label>
              <input id="chart-option-gradientBase" type="color" :value="modelValue.gradientBase || context.colors?.categorical || '#1d4ed8'" @change="setGradientBase($event.target.value)"></span>
          </div>
          <label v-else-if="field.type === 'checkbox'" class="chart-options-check" :for="id(field)">
            <input :id="id(field)" type="checkbox" :checked="modelValue[field.key]" @change="set(field, $event.target.checked)">
            <span>{{ label(field) }}</span>
          </label>
          <div v-else class="chart-options-field">
            <span><label :for="id(field)">{{ label(field) }}</label><output v-if="field.type === 'range'" :for="id(field)">{{ modelValue[field.key] }}</output></span>
            <select v-if="field.type === 'column' || field.type === 'categoryColumn'" :id="id(field)" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
              <option value="">{{ t('none') }}</option>
              <option v-for="column in (field.type === 'column' ? context.numericColumns : context.categoryColumns) || []" :key="column.id" :value="column.id">{{ column.label }}</option>
            </select>
            <select v-else-if="field.type === 'select'" :id="id(field)" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
              <option v-for="choice in field.choices" :key="choice" :value="choice">{{ choiceLabel(field, choice) }}</option>
            </select>
            <input v-else-if="field.type === 'range'" :id="id(field)" type="range" :min="field.min" :max="field.max" :step="field.step" :value="modelValue[field.key]" @input="set(field, $event.target.value)">
            <input v-else-if="field.type === 'number'" :id="id(field)" type="number" step="any" :placeholder="copy[field.placeholder ?? 'auto']" :value="modelValue[field.key] ?? ''" @change="set(field, $event.target.value)">
            <input v-else :id="id(field)" type="text" :placeholder="copy[field.placeholder ?? 'auto']" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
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
.chart-palette-swatches { display: flex; flex-wrap: wrap; gap: 4px; margin: 2px 0 0; padding: 0; list-style: none; }
.chart-palette-swatch { width: 24px; height: 24px; border: 1px solid var(--theme-border-hover); border-radius: 6px; cursor: grab; }
.chart-palette-swatch:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.chart-palette-hint, .chart-palette-warning { color: var(--theme-text-secondary); font-size: 13px; }
.chart-palette-warning { color: var(--theme-warning-text, var(--theme-text-primary)); }
.chart-palette-base { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--theme-text-secondary); }
.chart-palette-base input { width: 44px; height: 32px; padding: 0; border: 1px solid var(--theme-input-border); border-radius: 6px; background: none; }
</style>
