<script setup>
// A number. A value outside the range is said at once; `level` adds buttons for the usual confidence levels.
import { computed } from 'vue';
import FormField from './FormField.vue';
import { definedRange } from '../../services/defined-settings.js';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
  step: { type: [Number, String], default: 'any' },
  empty: { type: String, default: '' }, // key of i18n/messages.js: what leaving it empty means
  level: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);
const { context, value, O, label, helpKey } = useOption(props, emit);
const LEVELS = [0.9, 0.95, 0.99];
const range = computed(() => definedRange(props.name, props));
const blank = computed(() => value.value === '' || value.value === null || value.value === undefined);
const error = computed(() => {
  if (blank.value) return props.empty ? '' : O.value('number.required');
  const number = Number(value.value);
  if (!Number.isFinite(number)) return O.value('number.required');
  const { min, max } = range.value;
  if ((min !== undefined && number < min) || (max !== undefined && number > max)) return O.value(min === undefined ? 'number.max' : max === undefined ? 'number.min' : 'number.range', { min, max });
  return props.step === 1 && !Number.isInteger(number) ? O.value('number.integer') : '';
});
// As v-model on a number input: a number, or '' when it is empty.
const read = (text) => { const number = Number.parseFloat(text); return Number.isNaN(number) ? text : number; };
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" :required="required" :error="error">
    <div class="number-field">
      <input :id="id" type="number" :value="value" :min="range.min" :max="range.max" :step="step" :disabled="disabled" :placeholder="empty ? context.t(empty) : undefined"
        :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? id + '-error' : undefined" @input="value = read($event.target.value)">
      <span v-if="level" class="number-field-levels" role="group" :aria-label="O('level.usual')">
        <button v-for="item in LEVELS" :key="item" type="button" :aria-pressed="value === item ? 'true' : 'false'" @click="value = item">{{ Math.round(item * 100) }}%</button>
      </span>
    </div>
    <template #below><slot /></template>
  </FormField>
</template>

<style scoped>
.number-field { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.number-field input { flex: 0 1 12rem; width: auto !important; min-width: 6rem; }
.number-field-levels { display: inline-flex; gap: 4px; }
.number-field-levels button { min-width: 48px; min-height: 36px; padding: 4px 10px; border: 1px solid var(--theme-input-border); border-radius: 999px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.number-field-levels button:hover { background: var(--theme-btn-secondary-hover); }
.number-field-levels button[aria-pressed="true"] { border-color: var(--theme-brand-primary); background: var(--theme-brand-primary); color: var(--dads-on-brand); font-weight: 700; }
.number-field-levels button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
</style>
