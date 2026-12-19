<script setup>
// One control of a generated form that the user fills in (not a column, the data or a fitted model): a checkbox,
// a choice, a number, or text read as JSON (arrays, records) or as a string (a union that takes names).
import { splitUiInlineCode } from '@numero-uno-jpn/rstats-ui';

const props = defineProps({
  control: { type: Object, required: true },
  value: { default: undefined },
  fieldId: { type: String, required: true },
  engineDefault: { type: String, required: true },
});
const emit = defineEmits(['update']);

const choices = () => props.control.choices ?? (props.control.options ?? props.control.acceptedValues ?? []).map((value) => ({ value }));
const textOf = (value) => (value === undefined || value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value));
function parseText(text) {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  try { return JSON.parse(trimmed); } catch { /* not JSON */ }
  if (props.control.widget === 'array-input' || props.control.widget === 'numeric-vector-input') {
    const parts = trimmed.split(/[\s,;]+/).filter(Boolean);
    return parts.every((part) => Number.isFinite(Number(part))) ? parts.map(Number) : parts;
  }
  return trimmed;
}
const numberOf = (text) => (text === '' ? undefined : Number(text));
const choiceValue = (text) => choices().find((choice) => String(choice.value) === text)?.value;
</script>

<template>
  <div class="form-field" :data-path="control.path">
    <label v-if="control.widget === 'checkbox'" class="checkbox-field">
      <input :id="fieldId" type="checkbox" :checked="value === true" @change="emit('update', $event.target.checked)"> {{ control.label }}
    </label>
    <template v-else>
      <label :for="fieldId">{{ control.label }}<span v-if="control.required" aria-hidden="true"> *</span></label>
      <select v-if="control.widget === 'select'" :id="fieldId" :value="textOf(value)" @change="emit('update', choiceValue($event.target.value))">
        <option v-if="!control.required && control.defaultValue === undefined" value="">{{ engineDefault }}</option>
        <option v-for="choice in choices()" :key="String(choice.value)" :value="String(choice.value)">{{ choice.label ?? choice.value }}</option>
      </select>
      <input v-else-if="control.widget === 'number-input' || control.widget === 'integer-input'" :id="fieldId" type="number" step="any" :min="control.min" :max="control.max"
        :value="value ?? ''" @change="emit('update', numberOf($event.target.value))">
      <input v-else :id="fieldId" type="text" spellcheck="false" :value="textOf(value)" @change="emit('update', parseText($event.target.value))">
    </template>
    <small v-if="control.help" class="form-hint"><template v-for="(part, index) in splitUiInlineCode(control.help)" :key="index"><code v-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></small>
  </div>
</template>
