<script setup>
import { computed, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { distinctValues, suggestEventValue } from '../services/event-coding.js';
import { usedRows } from '../services/used-rows.js';

// "Which value of the status variable means the event?" — lists the values that actually occur
// in the column, so status columns coded as 1/0, 2/1, dead/alive, あり/なし … all work without
// rewriting the data. See services/event-coding.js.
const props = defineProps({
  id: { type: String, required: true },
  modelValue: { type: String, default: '' },
  dataset: { type: Object, required: true },
  variableId: { type: String, default: '' },
  locale: { type: String, default: 'en' },
  words: { type: Object, default: () => ({}) }, // { title, help, required } where the value is not an event in time
});
const emit = defineEmits(['update:modelValue']);
const translator = computed(() => createTranslator(props.locale));
const t = (key) => translator.value(key);

const variable = computed(() => props.dataset.variables.find((candidate) => candidate.id === props.variableId) || null);
const values = computed(() => variable.value ? distinctValues(usedRows(props.dataset), variable.value.name) : []);
const valueKeys = computed(() => values.value.map(String));
// A value that only rows left out have is still the event: the run says that no row used has it.
const known = computed(() => variable.value ? distinctValues(props.dataset.rows, variable.value.name).map(String) : []);

// Keep a valid choice; otherwise suggest a recognised event value, or leave it unselected.
watch([() => props.variableId, () => valueKeys.value.join('\u0000')], () => {
  if (!variable.value) return;
  if (known.value.includes(props.modelValue)) return;
  const suggestion = suggestEventValue(values.value) ?? '';
  if (suggestion !== props.modelValue) emit('update:modelValue', suggestion);
}, { immediate: true });

const problem = computed(() => {
  if (!variable.value) return '';
  if (!values.value.length) return t('eventValueNoValues');
  if (values.value.length > 2) return t('statusTooManyValues');
  if (!valueKeys.value.includes(props.modelValue)) return props.words.required ?? t(known.value.includes(props.modelValue) ? 'eventValueNotObserved' : 'eventValueRequired');
  return '';
});
</script>

<template>
  <fieldset v-if="variable" :id="id" class="form-field event-value-picker" :data-value="modelValue"
    :aria-describedby="id + '-help' + (problem ? ' ' + id + '-problem' : '')">
    <legend>{{ words.title ?? t('eventValue') }}</legend>
    <label v-for="(value, index) in values" :key="valueKeys[index]">
      <input type="radio" :name="id" :value="valueKeys[index]" :checked="modelValue === valueKeys[index]"
        @change="emit('update:modelValue', valueKeys[index])">
      {{ value }}
    </label>
    <small :id="id + '-help'">{{ words.help ?? t('eventValueHelp') }}</small>
    <small v-if="problem" :id="id + '-problem'" class="event-value-problem">{{ problem }}</small>
  </fieldset>
</template>
