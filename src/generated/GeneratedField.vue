<script setup>
// One control of a generated form that the user fills in (not a column, the data or a fitted model): a checkbox,
// a choice, a number, or text read as JSON (arrays, records) or as a string (a union that takes names).
// The frame is that of the dedicated screens (components/fields/FormField.vue): the help (help.js) is behind the (i).
import { computed, inject, onBeforeUnmount, ref, watch, watchEffect } from 'vue';
import AnalysisVariablePicker from '../components/AnalysisVariablePicker.vue';
import FormField from '../components/fields/FormField.vue';
import { optionText } from '../i18n/options/index.js';
import { choiceNames } from './choice-names.js';
import { helpOf } from './help.js';
import { typedExample } from './typed-examples.js';
import HelpText from './HelpText.vue';
import { readTyped } from './typed-values.js';
import { settingsRestored } from '../services/settings-restored.js';
import { unlessTyping } from '../services/typing.js';

const props = defineProps({
  control: { type: Object, required: true },
  fn: { type: String, required: true },
  value: { default: undefined },
  fieldId: { type: String, required: true },
  engineDefault: { type: String, required: true }, // of a choice
  optional: { type: String, required: true }, // in a field that may stay empty
  // A list of numbers: the columns it can be taken from, and the words for the two ways ({ typed, column, choose }).
  variables: { type: Array, default: () => [] },
  ways: { type: Object, default: null },
});
const emit = defineEmits(['update']);
const { dataset, locale } = inject('analysisContext');
const fromColumn = ref(false);
const usesColumn = computed(() => Boolean(props.ways) && (Boolean(props.value?.column) || fromColumn.value));
function setWay(column) {
  if (column === usesColumn.value) return;
  fromColumn.value = column;
  emit('update', undefined);
}
const O = computed(() => optionText(locale.value));

// `words`: a number, or one of a few words offered as buttons (typed-control.js).
const choices = computed(() => choiceNames({ ...props.control, choices: props.control.words ?? props.control.choices }, props.fn, O.value, props.value));
const isWord = computed(() => Boolean(props.control.words) && typeof props.value === 'string');
const help = computed(() => helpOf(props.control, props.fn, locale.value, choices.value));
// An example in the empty field, after the word that says it may stay empty.
const placeholder = computed(() => [props.control.required ? '' : props.optional, typedExample(props.control, props.fn, locale.value)].filter(Boolean).join(' · ') || undefined);
const textOf = (value) => (value === undefined || value === null ? '' : typeof value === 'string' ? value : JSON.stringify(value));
const numberOf = (text) => (text === '' ? undefined : Number(text));
// A choice beside which something of the user's own can be written: a value that is none of the choices is that.
const OWN = '…own';
const writes = ref(false);
// Settings brought in from elsewhere (an example, a card): the way of entering follows them.
const usualWay = () => { fromColumn.value = false; writes.value = false; };
watch(settingsRestored, usualWay);
const isOwn = computed(() => Boolean(props.control.free) && (writes.value || (props.value !== undefined && !choices.value.some((choice) => choice.value === props.value))));
function choose(text) {
  writes.value = text === OWN;
  emit('update', text === OWN ? undefined : choiceValue(text));
}
// The documented default is shown as chosen, and stays the function's own: it is not passed.
const choiceValue = (text) => (text === props.control.usual ? undefined : choices.value.find((choice) => String(choice.value) === text)?.value);
const toggleWord = (word) => emit('update', props.value === word ? props.control.defaultValue : word);
const isNumber = computed(() => ['number-input', 'integer-input'].includes(props.control.widget));
const isText = computed(() => !isNumber.value && !['select', 'checkbox'].includes(props.control.widget));

const error = computed(() => {
  const { value, control } = props;
  if (isNumber.value && !isWord.value && value !== undefined && value !== null) {
    const { min, max } = control;
    if (!Number.isFinite(Number(value))) return O.value('number.required');
    if ((min !== undefined && value < min) || (max !== undefined && value > max)) return O.value(min === undefined ? 'number.max' : max === undefined ? 'number.min' : 'number.range', { min, max });
  }
  // Text that starts as a list or a record but could not be read as one.
  return isText.value && typeof value === 'string' && /^\s*[[{]/.test(value) ? O.value('json.bad') : '';
});
// What the chosen one means, below the field; all of them are in the (i).
const chosen = computed(() => (props.control.widget === 'select' && !isOwn.value ? help.value.choices.find((choice) => String(choice.value) === textOf(props.value ?? props.control.usual ?? props.control.defaultValue))?.note ?? '' : ''));
const note = computed(() => chosen.value || (isText.value && Array.isArray(props.value) && props.value.length && props.value.every((item) => typeof item === 'number') ? O.value('list.read', { n: props.value.length }) : ''));

// "More settings" names the settings that are not at their default.
const more = inject('moreOptions', null);
if (more) {
  const key = Symbol(props.fieldId);
  watchEffect(() => more.set(key, {
    label: props.control.label,
    changed: JSON.stringify(props.value ?? null) !== JSON.stringify(props.control.defaultValue ?? null),
    reset: () => { usualWay(); emit('update', props.control.defaultValue); },
  }));
  onBeforeUnmount(() => more.remove(key));
}
</script>

<template>
  <FormField :id="fieldId" :label="control.label" :required="Boolean(control.required)" :inline="control.widget === 'checkbox'" :error="error" :note="note" :choices="help.choices" :advice-text="help.advice" :current="value ?? control.usual" :data-path="control.path">
    <template v-if="help.what" #tip><HelpText :text="help.what" /></template>
    <input v-if="control.widget === 'checkbox'" :id="fieldId" type="checkbox" :checked="value === true" @change="emit('update', $event.target.checked)">
    <select v-else-if="control.widget === 'select'" :id="fieldId" :value="isOwn ? OWN : textOf(value ?? control.usual)" @change="choose($event.target.value)">
      <option v-if="!control.required && control.defaultValue === undefined && !control.usual" value="">{{ engineDefault }}</option>
      <option v-for="choice in choices" :key="String(choice.value)" :value="String(choice.value)">{{ choice.label }}</option>
      <option v-if="control.free" :value="OWN">{{ O('gen.label.own') }}</option>
    </select>
    <div v-else-if="isNumber" class="generated-number-row">
    <input :id="fieldId" class="generated-number" type="number" step="any" :min="control.min" :max="control.max" :placeholder="control.required || isWord ? undefined : optional"
      :value="unlessTyping(fieldId, isWord ? '' : value ?? '')" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? fieldId + '-error' : undefined" @change="emit('update', numberOf($event.target.value))">
    <span v-if="control.words" class="generated-words" role="group" :aria-label="control.label">
      <button v-for="choice in choices" :key="choice.value" type="button" :aria-pressed="value === choice.value ? 'true' : 'false'" @click="toggleWord(choice.value)">{{ choice.label }}</button>
    </span>
    </div>
    <div v-if="ways" class="generated-words generated-ways" role="group" :aria-label="control.label">
      <button v-for="column in [false, true]" :key="String(column)" type="button" :aria-pressed="usesColumn === column ? 'true' : 'false'" @click="setWay(column)">{{ column ? ways.column : ways.typed }}</button>
    </div>
    <AnalysisVariablePicker v-if="usesColumn" :id="fieldId" :model-value="value?.column || ''" keeps-other :variables="variables" :dataset="dataset" :locale="locale"
      :allow-empty="true" :empty-label="ways.choose" @update:model-value="emit('update', $event ? { column: $event } : undefined)" />
    <input v-else-if="isText" :id="fieldId" type="text" spellcheck="false" autocomplete="off" :placeholder="placeholder"
      :value="unlessTyping(fieldId, textOf(value))" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? fieldId + '-error' : note ? fieldId + '-note' : undefined" @change="emit('update', readTyped($event.target.value, control.widget))">
    <input v-if="isOwn" :id="fieldId + '-own'" type="text" class="generated-own" spellcheck="false" autocomplete="off" :aria-label="`${control.label}: ${O('gen.label.own')}`" :value="unlessTyping(fieldId + '-own', textOf(value))" @change="emit('update', readTyped($event.target.value, control.widget))">
  </FormField>
</template>

<style scoped>
.generated-number-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.generated-number-row .generated-number { flex: 0 1 14rem; width: auto; min-width: 8rem; max-width: 14rem; }
.generated-ways { margin-bottom: 6px; }
.generated-own { margin-top: 6px; }
.generated-words { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.generated-words button { min-width: 44px; min-height: 36px; padding: 4px 10px; border: 1px solid var(--theme-input-border); border-radius: 999px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font: inherit; font-size: 14px; cursor: pointer; }
.generated-words button:hover { background: var(--theme-btn-secondary-hover); }
.generated-words button[aria-pressed="true"] { border-color: var(--theme-brand-primary); background: var(--theme-brand-primary); color: var(--dads-on-brand); font-weight: 700; }
.generated-words button:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
</style>
