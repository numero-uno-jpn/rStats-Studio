<script setup>
// Text the analysis reads itself: more data pasted in, or options as JSON (`json`: a mistake in it is said at once).
import { computed } from 'vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({ ...fieldProps, rows: { type: Number, default: 1 }, json: { type: Boolean, default: false }, example: { type: String, default: '' }, note: { type: String, default: '' } });
const emit = defineEmits(['update:modelValue']);
const { value, O, label, helpKey } = useOption(props, emit);
const described = computed(() => (error.value ? `${props.id}-error` : props.note ? `${props.id}-note` : undefined));
const error = computed(() => {
  if (!props.json || !String(value.value ?? '').trim()) return '';
  try { JSON.parse(value.value); return ''; } catch { return O.value('json.bad'); }
});
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" :note="note" :error="error">
    <textarea v-if="rows > 1" :id="id" v-model="value" :rows="rows" spellcheck="false" :placeholder="example" :aria-invalid="error ? 'true' : undefined" :aria-describedby="described"></textarea>
    <input v-else :id="id" v-model="value" type="text" spellcheck="false" autocomplete="off" :placeholder="example" :disabled="disabled" :aria-invalid="error ? 'true' : undefined" :aria-describedby="described">
  </FormField>
</template>
