<script setup>
// A setting that is on or off.
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({ ...fieldProps, note: { type: String, default: '' } });
const emit = defineEmits(['update:modelValue']);
const { value, label, helpKey } = useOption(props, emit);
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" :note="note" inline>
    <input :id="id" type="checkbox" :checked="value === true" :disabled="disabled" :aria-describedby="note ? id + '-note' : undefined" @change="value = $event.target.checked">
  </FormField>
</template>
