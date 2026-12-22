<script setup>
// One control of a generated form that the user fills in (not a column, the data or a fitted model): a checkbox,
// a choice, a number, or text read as JSON (arrays, records) or as a string (a union that takes names).
// The frame is that of the dedicated screens (components/fields/FormField.vue): rstats-ui's help is behind the (i).
import { computed, inject, onBeforeUnmount, watchEffect } from 'vue';
import FormField from '../components/fields/FormField.vue';
import { optionText } from '../i18n/options/index.js';
import { choiceNames } from './choice-names.js';
import HelpText from './HelpText.vue';
import { readTyped } from './typed-values.js';

const props = defineProps({
  control: { type: Object, required: true },
  fn: { type: String, required: true },
  value: { default: undefined },
  fieldId: { type: String, required: true },
  engineDefault: { type: String, required: true },
});
const emit = defineEmits(['update']);
const { locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));

const choices = computed(() => choiceNames(props.control, props.fn, O.value, props.value));
const textOf = (value) => (value === undefined || value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value));
const numberOf = (text) => (text === '' ? undefined : Number(text));
const choiceValue = (text) => choices.value.find((choice) => String(choice.value) === text)?.value;
const isNumber = computed(() => ['number-input', 'integer-input'].includes(props.control.widget));
const isText = computed(() => !isNumber.value && !['select', 'checkbox'].includes(props.control.widget));

const error = computed(() => {
  const { value, control } = props;
  if (isNumber.value && value !== undefined && value !== null) {
    const { min, max } = control;
    if (!Number.isFinite(Number(value))) return O.value('number.required');
    if ((min !== undefined && value < min) || (max !== undefined && value > max)) return O.value(min === undefined ? 'number.max' : max === undefined ? 'number.min' : 'number.range', { min, max });
  }
  // Text that starts as a list or a record but could not be read as one.
  return isText.value && typeof value === 'string' && /^\s*[[{]/.test(value) ? O.value('json.bad') : '';
});
const note = computed(() => (isText.value && Array.isArray(props.value) && props.value.length && props.value.every((item) => typeof item === 'number') ? O.value('list.read', { n: props.value.length }) : ''));

// "More settings" names the settings that are not at their default.
const more = inject('moreOptions', null);
if (more) {
  const key = Symbol(props.fieldId);
  watchEffect(() => more.set(key, {
    label: props.control.label,
    changed: JSON.stringify(props.value ?? null) !== JSON.stringify(props.control.defaultValue ?? null),
    reset: () => emit('update', props.control.defaultValue),
  }));
  onBeforeUnmount(() => more.remove(key));
}
</script>

<template>
  <FormField :id="fieldId" :label="control.label" :required="Boolean(control.required)" :inline="control.widget === 'checkbox'" :error="error" :note="note" :data-path="control.path">
    <template v-if="control.help" #tip><HelpText :text="control.help" /></template>
    <input v-if="control.widget === 'checkbox'" :id="fieldId" type="checkbox" :checked="value === true" @change="emit('update', $event.target.checked)">
    <select v-else-if="control.widget === 'select'" :id="fieldId" :value="textOf(value)" @change="emit('update', choiceValue($event.target.value))">
      <option v-if="!control.required && control.defaultValue === undefined" value="">{{ engineDefault }}</option>
      <option v-for="choice in choices" :key="String(choice.value)" :value="String(choice.value)">{{ choice.label }}</option>
    </select>
    <input v-else-if="isNumber" :id="fieldId" class="generated-number" type="number" step="any" :min="control.min" :max="control.max" :placeholder="control.required ? undefined : engineDefault"
      :value="value ?? ''" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? fieldId + '-error' : undefined" @change="emit('update', numberOf($event.target.value))">
    <input v-else :id="fieldId" type="text" spellcheck="false" autocomplete="off" :placeholder="control.required ? undefined : engineDefault"
      :value="textOf(value)" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? fieldId + '-error' : note ? fieldId + '-note' : undefined" @change="emit('update', readTyped($event.target.value, control.widget))">
  </FormField>
</template>

<style scoped>
.generated-number { max-width: 14rem; }
</style>
