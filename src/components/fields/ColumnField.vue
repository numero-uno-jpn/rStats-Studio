<script setup>
// One column (AnalysisVariablePicker with its label and explanation). `kind` says what fits: numeric, category or any; the ID
// column is never offered. The list ends with the columns that are not offered, and an empty list says what is needed.
import { computed, inject } from 'vue';
import AnalysisVariablePicker from '../AnalysisVariablePicker.vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  kind: { type: String, default: 'any' },
  variables: { type: Array, default: null }, // instead of `kind`: exactly these
  exclude: { type: Array, default: () => [] }, // IDs already used in another field
  withId: { type: Boolean, default: false }, // names of the rows: the ID column fits too
  empty: { type: String, default: '' }, // key of i18n/messages.js: what no column means ("None", "Row order")
});
const emit = defineEmits(['update:modelValue']);
const { context, value, O, label, helpKey } = useOption(props, emit);
const { dataset, locale, numericColumnVariables, categoricalVariables } = context;
const nameOf = (variable) => variable.label || variable.name;
const fitting = computed(() => (props.variables ?? (props.kind === 'numeric' ? numericColumnVariables.value : props.kind === 'category' ? categoricalVariables.value : dataset.value.variables)).filter((variable) => props.withId || variable.role !== 'id'));
const offered = computed(() => fitting.value.filter((variable) => !props.exclude.includes(variable.id)));
const left = computed(() => { const fits = new Set(fitting.value.map(({ id }) => id)); return dataset.value.variables.filter(({ id }) => !fits.has(id)); });
const only = computed(() => O.value(`column.only.${props.kind}`) ?? '');
const footer = computed(() => (props.kind !== 'any' && left.value.length ? O.value('column.left', { only: only.value, names: left.value.slice(0, 6).map(nameOf).join(', ') + (left.value.length > 6 ? '…' : '') }) : ''));
const failed = inject('analysisFailedRuns', null);
const short = computed(() => props.required && !value.value);
</script>

<template>
  <FormField :id="id" :label="label" :help="helpKey" :required="required" :error="failed && short && offered.length ? O('column.choose') : ''">
    <p v-if="!offered.length && !value" class="column-field-none">{{ O('column.none', { only }) }}</p>
    <AnalysisVariablePicker v-else :id="id" v-model="value" keeps-other :variables="offered" :dataset="dataset" :locale="locale" :allow-empty="Boolean(empty)" :empty-label="empty ? context.t(empty) : ''" :footer="footer" />
    <template #below><slot /></template>
  </FormField>
</template>

<style scoped>
.column-field-none { margin: 0; padding: 8px 12px; border: 1px dashed var(--theme-input-border); border-radius: 6px; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
</style>
