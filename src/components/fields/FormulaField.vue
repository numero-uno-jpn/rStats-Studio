<script setup>
// The model as it will be fitted, in the names of the columns, and the button that opens the model builder
// (components/ModelBuilder.vue) for what the pickers cannot express. `build` gives the formula of the chosen columns: the
// field follows the choice. A model changed in the builder keeps what was built while the columns change
// (services/model-formula.js followChoice); a formula that cannot be read as parts stays as it is, and the field says so.
import { computed, ref, watch } from 'vue';
import { modelText } from '../../i18n/model-builder.js';
import { formulaAliases } from '../../services/analysisData.js';
import { followChoice, readModel, sameModel, toTitles } from '../../services/model-formula.js';
import { settingsRestored } from '../../services/settings-restored.js';
import { usedRows } from '../../services/used-rows.js';
import ModelBuilder from '../ModelBuilder.vue';
import FormField from './FormField.vue';
import { fieldProps, useOption } from './use-option.js';

const props = defineProps({
  ...fieldProps,
  build: { type: Function, default: null },
  // The columns that can be predictors (all but the outcome when not given), and what takes the ones chosen in the builder.
  allowed: { type: Array, default: null },
  choose: { type: Function, default: null },
  intercept: { type: Boolean, default: true },
});
const emit = defineEmits(['update:modelValue']);
const { context, value, label, helpKey } = useOption(props, emit);
const M = computed(() => modelText(context.locale.value));
const columns = computed(() => formulaAliases(context.dataset.value).map(({ variable, alias }) => ({ name: alias, title: variable.label || variable.name, column: variable.name, variable })));
const built = computed(() => props.build?.() ?? '');
const byHand = computed(() => Boolean(props.build && value.value.trim() && !sameModel(value.value, built.value)));
const parts = computed(() => readModel(value.value));
const allowed = computed(() => props.allowed ?? columns.value.filter(({ name }) => !new RegExp(`(?<![\\p{L}\\p{N}._])${name}(?![\\p{L}\\p{N}._])`, 'u').test(value.value.split('~')[0])).map(({ variable }) => variable.id));

// Did the field follow the choice before this change? While the columns change, a formula written by hand is written for the new
// ones first (composables/useAnalysisChoices.js) and can then read as the formula of the choice before.
let followed = true;
watch([value, built], () => { followed = !byHand.value; }, { immediate: true, flush: 'post' });
// The choice by the columns themselves: the short names stand for other columns when one is added or deleted.
const choiceOf = (formula) => formula.replace(/\bv\d+\b/g, (alias) => columns.value.find(({ name }) => name === alias)?.variable.id ?? alias);
const choice = computed(() => ({ formula: built.value, ids: choiceOf(built.value), names: columns.value.map(({ name, variable }) => `${name} ${variable.id}`).join('\n') }));
watch([choice, settingsRestored], ([now, restored], [was, before]) => {
  if (restored !== before || !props.build || !now.formula) return;
  if (!value.value.trim() || (followed && sameModel(value.value, was.formula))) { value.value = now.formula; return; }
  if (!followed && now.ids !== was.ids && now.names === was.names && was.formula) value.value = followChoice(value.value, was.formula, now.formula) ?? value.value;
});

// A number entered as categories needs no mark here: the builder and the result tables say it.
const readable = computed(() => toTitles(value.value.replace(/factor\s*\(\s*(v\d+)\s*\)/g, '$1'), columns.value).replace(/`/g, ''));

const open = ref(false);
function use({ formula, columns: ids }) {
  value.value = formula;
  if (ids) props.choose?.(ids);
  open.value = false;
}
</script>

<template>
  <FormField :id="id + '-open'" :label="label" :help="helpKey">
    <p v-if="value.trim()" class="formula-readable">{{ readable }}</p>
    <p v-if="byHand" class="formula-by-hand" role="status">{{ M(parts ? 'built' : 'asText') }} <button type="button" class="ui-button ui-button--text" @click="value = built">{{ M('plain') }}</button></p>
    <button :id="id + '-open'" type="button" class="ui-button ui-button--secondary formula-open" :disabled="!value.trim()" @click="open = true">{{ M('open') }}</button>
    <ModelBuilder v-if="open" :id="id" open :formula="value" :columns="columns" :allowed="allowed" :rows="usedRows(context.dataset.value)" :locale="context.locale.value" :intercept="intercept" @close="open = false" @use="use" />
  </FormField>
</template>

<style scoped>
.formula-readable { margin: 0 0 8px; padding: 8px 12px; border-left: 3px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); overflow-wrap: anywhere; font-size: 14px; line-height: 1.6; }
.formula-by-hand { margin: 4px 0 8px; padding: 6px 10px; border: 1px solid var(--theme-border); border-radius: 6px; font-size: 14px; line-height: 1.6; }
</style>
