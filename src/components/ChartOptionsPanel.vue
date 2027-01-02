<script setup>
// The chart builder's settings, drawn from their definitions (charts/chart-options.js): "how to draw" for the chart
// type and "appearance" for every type, each a section that folds. Fields that do not apply are not shown.
import { computed, ref } from 'vue';
import AnalysisVariablePicker from './AnalysisVariablePicker.vue';
import LevelInput from './fields/LevelInput.vue';
import SortableList from './SortableList.vue';
import { chartOptionMessages } from '../i18n/app-copy.js';
import { chartOptionNote } from '../i18n/chart-option-notes.js';
import { SCALE_LABELS, chartOptionSections, defaultChartOptions } from '../charts/chart-options.js';
import { movePaletteColor, paletteBaseColors, paletteColors } from '../charts/palettes.js';
import { contrastRatio } from '../charts/theme-colors.js';
import { unlessTyping } from '../services/typing.js';

const props = defineProps({
  // { kind, hasGroup, numericX }
  context: { type: Object, required: true },
  modelValue: { type: Object, required: true },
  dataset: { type: Object, default: null }, // for the fields that take a column
  locale: { type: String, default: 'en' },
  t: { type: Function, required: true },
  // Other definitions than the chart builder's (charts/chart-options.js), e.g. the pairs grid's (charts/pairs-options.js):
  // sections(context, options) → [{ id, fields }] and defaults() → options. Without them, the chart builder's.
  sections: { type: Function, default: null },
  defaults: { type: Function, default: null },
  idPrefix: { type: String, default: 'chart-option-' },
});
const emit = defineEmits(['update:modelValue']);
const copy = computed(() => chartOptionMessages[props.locale] || chartOptionMessages.en);
const sections = computed(() => (props.sections ?? chartOptionSections)(props.context, props.modelValue));
// On a narrow screen the sections start closed (the chart stays in view above them; open the one you need).
const startOpen = typeof window === 'undefined' || !window.matchMedia?.('(max-width: 900px)').matches;
const label = (field) => {
  if (field.appLabel) return props.t(field.appLabel);
  return field.type === 'columnLevel' ? copy.value[field.label].replace('{column}', props.context.columnNames?.[field.column] ?? '') : copy.value[field.label];
};
const levelsFor = (field) => (field.type === 'columnLevel' ? props.context.columnLevels?.[field.column] : props.context.groupLevels) ?? [];
const choiceLabel = (field, choice) => (field.key.endsWith('Scale') ? props.t(SCALE_LABELS[choice]) : copy.value[`${field.label}.${choice}`] ?? choice);
const id = (field) => props.idPrefix + field.key;
const note = (field) => chartOptionNote(field, props.modelValue[field.key], props.locale);
const swatchId = computed(() => (props.idPrefix === 'chart-option-' ? 'chart-palette-swatch-' : `${props.idPrefix}swatch-`));
function columnsOf(field) {
  if (field.type === 'anyColumn') return props.dataset?.variables ?? [];
  const listed = (field.type === 'column' ? props.context.numericColumns : props.context.categoryColumns) || [];
  return listed.map((column) => props.dataset?.variables.find((variable) => variable.id === column.id)).filter(Boolean);
}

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
function choosePalette(id) {
  emit('update:modelValue', { ...props.modelValue, palette: id, paletteOrder: null });
}
function moveSwatch(from, to) {
  const length = paletteBaseColors(props.modelValue.palette, paletteOptions.value).length;
  emit('update:modelValue', { ...props.modelValue, paletteOrder: movePaletteColor(props.modelValue.paletteOrder, length, from, to) });
}
const swatchName = (colour, index) => copy.value.paletteSwatch.replace('{n}', index + 1).replace('{colour}', colour);
function setGradientBase(value) {
  emit('update:modelValue', { ...props.modelValue, gradientBase: value, paletteOrder: null });
}
const resets = ref(0); // a value that was refused stands in its field only
function reset() {
  resets.value += 1;
  emit('update:modelValue', (props.defaults ?? defaultChartOptions)());
}
</script>

<template>
  <aside class="chart-options" :aria-label="copy.panel">
    <slot></slot>
    <details v-for="section in sections" :key="section.id" class="chart-options-section" :open="startOpen">
      <summary>{{ copy[section.id] }}</summary>
      <div class="chart-options-fields">
        <template v-for="field in section.fields" :key="field.key">
          <div v-if="field.type === 'palette'" class="chart-options-field chart-palette">
            <span><label :for="id(field)">{{ label(field) }}</label></span>
            <select :id="id(field)" :value="modelValue.palette" @change="choosePalette($event.target.value)">
              <option v-for="choice in field.choices" :key="choice" :value="choice">{{ copy['palette.' + choice] }}</option>
            </select>
            <SortableList :items="swatches" :item-key="(colour, index) => colour + index" :item-label="swatchName" :label="copy.paletteOrder" :locale="locale"
              orientation="horizontal" custom-handle list-class="chart-palette-swatches" @move="moveSwatch">
              <template #default="{ item: colour, index, handleProps }">
                <button :id="swatchId + index" type="button" class="chart-palette-swatch" :style="{ background: colour }" :title="colour" v-bind="handleProps"></button>
              </template>
            </SortableList>
            <small class="chart-palette-hint">{{ copy.paletteHint }}</small>
            <small v-if="lowContrast" class="chart-palette-warning">{{ copy.paletteLowContrast }}</small>
            <span v-if="modelValue.palette === 'gradient'" class="chart-palette-base"><label :for="idPrefix + 'gradientBase'">{{ copy.gradientBase }}</label>
              <input :id="idPrefix + 'gradientBase'" type="color" :value="modelValue.gradientBase || context.colors?.categorical || '#1d4ed8'" @change="setGradientBase($event.target.value)"></span>
          </div>
          <div v-else-if="field.type === 'checkbox'" class="chart-options-field">
            <label class="chart-options-check" :for="id(field)">
              <input :id="id(field)" type="checkbox" :checked="modelValue[field.key]" :aria-describedby="note(field) ? id(field) + '-note' : undefined" @change="set(field, $event.target.checked)">
              <span>{{ label(field) }}</span>
            </label>
            <small v-if="note(field)" :id="id(field) + '-note'" class="chart-options-note">{{ note(field) }}</small>
          </div>
          <div v-else class="chart-options-field">
            <span><label :for="id(field)">{{ label(field) }}</label><output v-if="field.type === 'range'" :for="id(field)">{{ modelValue[field.key] }}</output></span>
            <AnalysisVariablePicker v-if="['column', 'categoryColumn', 'anyColumn'].includes(field.type)" :id="id(field)" :model-value="modelValue[field.key] || ''" :variables="columnsOf(field)" :dataset="dataset" :locale="locale" allow-empty :empty-label="t('none')" :preview="false" @update:model-value="set(field, $event)" />
            <select v-else-if="field.type === 'select'" :id="id(field)" :aria-describedby="note(field) ? id(field) + '-note' : undefined" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
              <option v-for="choice in field.choicesFor?.(modelValue) ?? field.choices" :key="choice" :value="choice">{{ choiceLabel(field, choice) }}</option>
            </select>
            <select v-else-if="field.type === 'groupLevel' || field.type === 'columnLevel'" :id="id(field)" :value="modelValue[field.key]" @change="set(field, $event.target.value)">
              <option value="">{{ copy.auto }}</option>
              <option v-for="level in levelsFor(field)" :key="level" :value="level">{{ level }}</option>
            </select>
            <LevelInput v-else-if="field.type === 'level'" :key="resets" :id="id(field)" :model-value="modelValue[field.key]" :locale="locale" @update:model-value="set(field, String($event))" />
            <input v-else-if="field.type === 'range'" :id="id(field)" :aria-describedby="note(field) ? id(field) + '-note' : undefined" type="range" :min="field.min" :max="field.max" :step="field.step" :value="modelValue[field.key]" @input="set(field, $event.target.value)">
            <input v-else-if="field.type === 'number'" :id="id(field)" :aria-describedby="note(field) ? id(field) + '-note' : undefined" type="number" step="any" :placeholder="copy[field.placeholder ?? 'auto']" :value="unlessTyping(id(field), modelValue[field.key] ?? '')" @change="set(field, $event.target.value)">
            <input v-else :id="id(field)" type="text" :placeholder="copy[field.placeholder ?? 'auto']" :value="unlessTyping(id(field), modelValue[field.key] ?? '')" @change="set(field, $event.target.value)">
            <small v-if="note(field)" :id="id(field) + '-note'" class="chart-options-note">{{ note(field) }}</small>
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
.chart-options-fields { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding-top: 6px; }
.chart-options-field { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; } /* or the row of the confidence level widens the pane in Firefox */
.chart-options-field > span { display: flex; justify-content: space-between; gap: 8px; color: var(--theme-text-secondary); }
.chart-options-field output { color: var(--theme-text-primary); font-variant-numeric: tabular-nums; }
.chart-options-field select, .chart-options-field input[type="text"], .chart-options-field input[type="number"] {
  min-width: 0; min-height: 36px; padding: 6px 8px; border: 1px solid var(--theme-input-border); border-radius: 6px;
  background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit;
}
.chart-options-field input[type="range"] { width: 100%; margin-inline: 0; accent-color: var(--theme-brand-primary); }
.chart-options-check { display: flex; align-items: center; gap: 8px; }
.chart-options-note { color: var(--theme-text-secondary); font-size: 14px; line-height: 1.5; }
.chart-options-reset { justify-self: start; }
.chart-palette-swatches { display: flex; flex-wrap: wrap; gap: 4px; margin: 2px 0 0; padding: 0; list-style: none; }
.chart-palette-swatch { width: 24px; height: 24px; border: 1px solid var(--theme-border-hover); border-radius: 6px; cursor: grab; }
.chart-palette-swatch:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.chart-palette-hint, .chart-palette-warning { color: var(--theme-text-secondary); font-size: 13px; }
.chart-palette-warning { color: var(--theme-warning-text, var(--theme-text-primary)); }
.chart-palette-base { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--theme-text-secondary); }
.chart-palette-base input { width: 44px; height: 32px; padding: 0; border: 1px solid var(--theme-input-border); border-radius: 6px; background: none; }
</style>
