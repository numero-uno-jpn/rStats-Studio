<script setup>
// Several numbers, kept as the text the analyses read. With `items` (names) there is one input per number, for lists of a known
// length; otherwise they are typed or pasted (commas, spaces, semicolons, tabs or lines), and what was read is shown below.
// `json` keeps "[1, 2]" instead of "1, 2".
import { computed } from 'vue';
import { joinNumbers, readNumbers } from '../../services/number-list.js';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';
import { unlessTyping } from '../../services/typing.js';

const props = defineProps({
  ...fieldProps,
  items: { type: Array, default: null },
  json: { type: Boolean, default: false },
  example: { type: String, default: '' },
  empty: { type: String, default: '' }, // key of i18n/messages.js: what leaving it empty means
  integer: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);
const { context, value, O, label, helpKey } = useOption(props, emit);
const read = computed(() => readNumbers(value.value));
const error = computed(() => {
  if (read.value.bad.length) return O.value('list.bad', { text: read.value.bad.join(', ') });
  if (props.integer && read.value.numbers.some((number) => !Number.isInteger(number))) return O.value('number.integer');
  const missing = props.items && read.value.numbers.length ? props.items.length - read.value.numbers.length : 0;
  return missing ? O.value('list.count', { n: props.items.length }) : '';
});
const note = computed(() => (error.value ? '' : read.value.numbers.length ? (props.items ? '' : O.value('list.read', { n: read.value.numbers.length })) : props.empty ? O.value('list.empty', { meaning: context.t(props.empty) }) : ''));
// One input per number: the others keep their text while one is being typed.
const parts = computed(() => (props.items ?? []).map((_, index) => read.value.parts[index] ?? ''));
// Kept with one separator, whatever was typed or pasted: the analyses split at commas and spaces only.
function tidy() {
  const { bad, numbers, parts: typed } = read.value;
  if (!bad.length && numbers.length && numbers.length === typed.length) value.value = joinNumbers(numbers.map(String), props.json);
}
function setPart(index, text) {
  const next = parts.value.map((part, i) => (i === index ? text.trim() : part));
  value.value = next.every((part) => !part) ? '' : joinNumbers(next, props.json);
}
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" :required="required" :error="error" :note="note" :group="Boolean(items)">
    <div v-if="items" class="number-list">
      <label v-for="(item, index) in items" :key="index">{{ item }}<input :id="index ? `${id}-${index}` : id" type="number" step="any" :value="unlessTyping(index ? `${id}-${index}` : id, parts[index])" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? id + '-error' : undefined" @change="setPart(index, $event.target.value)"></label>
    </div>
    <input v-else :id="id" v-model="value" type="text" inputmode="decimal" spellcheck="false" autocomplete="off" :disabled="disabled" :placeholder="example" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? id + '-error' : id + '-note'" @change="tidy">
  </FormField>
</template>

<style scoped>
.number-list { display: flex; flex-wrap: wrap; gap: 8px 16px; }
.options-card .number-list label { display: flex; flex: 0 1 10rem; flex-direction: column; align-items: stretch; gap: 4px; margin: 0; overflow-wrap: anywhere; font-size: 14px; font-weight: 500 !important; }
</style>
