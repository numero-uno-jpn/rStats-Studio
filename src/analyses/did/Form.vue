<script setup>
import { computed, inject, watch } from 'vue';
import ColumnListPicker from '../../components/ColumnListPicker.vue';
import EventValuePicker from '../../components/EventValuePicker.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';

const { dataset, locale, didClusterVariable, didCovariates, didFirstTreated, didGroupVariable, didOutcomeVariable, didTimeVariable, didTreatedValue } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const main = computed(() => [didOutcomeVariable.value, didTimeVariable.value, didGroupVariable.value]);
const candidates = computed(() => ({ ids: dataset.value.variables.filter(({ id }) => ![...main.value, didClusterVariable.value].includes(id)).map(({ id }) => id), reason: 'used' }));
// The points in time at which the treatment can have started: all but the first.
const times = computed(() => {
  const variable = dataset.value.variables.find(({ id }) => id === didTimeVariable.value);
  return variable ? orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name])).map(String) : [];
});
const starts = computed(() => [...(times.value.includes(didFirstTreated.value) ? [] : [{ value: '', name: O.value('did.choose') }]), ...times.value.slice(1, 1001).map((value) => ({ value, name: value }))]);
watch(times, (values) => {
  if (values.length && !values.slice(1).includes(didFirstTreated.value)) didFirstTreated.value = values.length === 2 ? values[1] : '';
}, { immediate: true });
</script>

<template>
  <ColumnField id="did-outcome" name="didOutcomeVariable" :label-text="O('label.didOutcomeVariable')" kind="numeric" required :exclude="[didTimeVariable, didGroupVariable]" />
  <ColumnField id="did-group" name="didGroupVariable" :label-text="O('label.didGroupVariable')" required :exclude="[didOutcomeVariable, didTimeVariable]" />
  <EventValuePicker id="did-treated-value" v-model="didTreatedValue" :dataset="dataset" :variable-id="didGroupVariable" :locale="locale"
    :words="{ title: O('did.treated'), help: O('did.treated.help'), required: O('did.problem.treated') }" />
  <ColumnField id="did-time" name="didTimeVariable" :label-text="O('label.didTimeVariable')" required :exclude="[didOutcomeVariable, didGroupVariable]" />
  <ChoiceField v-if="times.length > 1" id="did-start" name="didFirstTreated" :label-text="O('label.didFirstTreated')" :values="starts" required />
  <ColumnListPicker id="did-covariates" v-model="didCovariates" kind="predictors" foldable :label="O('label.didCovariates')" :hint="O('field.didCovariates')" :accepts="candidates" :dataset="dataset" :locale="locale" />
  <ColumnField id="did-cluster" name="didClusterVariable" :label-text="O('label.didClusterVariable')" with-id empty="none" :exclude="[...main, ...didCovariates]" />
  <MoreOptions>
    <NumberField id="did-confidence" name="didConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" :step="0.01" level />
  </MoreOptions>
</template>
