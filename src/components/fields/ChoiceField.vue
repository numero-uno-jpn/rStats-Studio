<script setup>
// One of a few values. The names are in the user's language, with the name used in R beside them (`code`); what the chosen
// one means is written below, and the (i) explains them all.
import { computed } from 'vue';
import FormField from './FormField.vue';
import { definedChoices } from '../../services/defined-settings.js';
import { choiceWords, fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  set: { type: String, default: '' }, // choice.<set>.<value>; the setting's name when not given
  values: { type: Array, required: true }, // values, or { value, name, note } when the words are the caller's
  code: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);
const { value, O, label, helpKey } = useOption(props, emit);
const words = (item) => (item && typeof item === 'object' ? { note: '', ...item } : choiceWords(O.value, props.set || props.name, item, { code: props.code }));
const choices = computed(() => {
  const list = definedChoices(props.name, props.values).map(words);
  // A saved value that is not offered now is shown, not replaced silently by an empty field.
  return value.value === '' || value.value === null || value.value === undefined || list.some((choice) => choice.value === value.value) ? list : [...list, words(value.value)];
});
const chosen = computed(() => choices.value.find((choice) => choice.value === value.value));
const choose = (event) => { value.value = choices.value[event.target.selectedIndex].value; };
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" :required="required" :choices="choices" :current="value" :note="chosen?.note ?? ''">
    <select :id="id" :value="value" :disabled="disabled" :aria-describedby="chosen?.note ? id + '-note' : undefined" @change="choose">
      <option v-for="choice in choices" :key="String(choice.value)" :value="choice.value" :selected="choice.value === value" :data-missing-text="choice.missing ? '' : undefined">{{ choice.name }}</option>
    </select>
    <template #below><slot /></template>
  </FormField>
</template>
