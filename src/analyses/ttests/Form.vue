<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';

const { dataset, groupVariable, locale, numericVariables, outcomeVariable, pairedVariable, ttestMode } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const columnOf = (id) => dataset.value.variables.find((variable) => variable.id === id);
const nameOf = (variable) => variable.label || variable.name;
const groups = computed(() => { const variable = columnOf(groupVariable.value); return variable ? orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name])) : []; });
// What is subtracted from what: it decides the sign of the difference and the meaning of "less" and "greater".
const difference = computed(() => {
  const [first, second] = [columnOf(outcomeVariable.value), columnOf(pairedVariable.value)];
  if (ttestMode.value === 'paired') return first && second ? { a: nameOf(first), b: nameOf(second) } : null;
  return ttestMode.value === 'independent' && groups.value.length === 2 ? { a: groups.value[0], b: groups.value[1] } : null;
});
</script>

<template>
  <ChoiceField id="ttest-mode" name="ttestMode" label="ttestMode" :values="['independent', 'paired', 'oneSample']" />
  <ColumnField id="outcome-variable" name="outcomeVariable" label="dependent" :help="ttestMode === 'paired' ? 'ttestFirst' : 'outcomeVariable'" kind="numeric" :variables="numericVariables" required />
  <ColumnField v-if="ttestMode === 'independent'" id="group-variable" name="groupVariable" label="group" kind="category" required>
    <p v-if="groupVariable && groups.length !== 2" class="field-warning" role="status">{{ O('ttest.problem.groups', { n: groups.length }) }}</p>
  </ColumnField>
  <ColumnField v-if="ttestMode === 'paired'" id="paired-variable" name="pairedVariable" label="pairedWith" kind="numeric" :variables="numericVariables" empty="selectVariable" required :exclude="[outcomeVariable]" />
  <ChoiceField v-if="ttestMode === 'independent'" id="method" name="method" label="method" help="ttestMethod" set="ttestMethod" :values="['welch', 'student']" />
  <NumberField id="ttest-mu" name="ttestMu" :label="ttestMode === 'oneSample' ? 'ttestNullMean' : 'ttestNullDifference'" :help="ttestMode === 'oneSample' ? 'ttestNullMean' : 'ttestNullDifference'" />
  <ChoiceField id="ttest-alternative" name="ttestAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']">
    <p v-if="difference" class="option-field-note">{{ O('ttest.difference', difference) }}</p>
  </ChoiceField>
  <NumberField id="ttest-confidence" name="ttestConfidence" label="confidenceLevel" help="confidence" :min="0.5" :max="0.9999" :step="0.01" level />
  <CheckField v-if="ttestMode !== 'independent'" id="ttest-signed" name="ttestSignedTests" :label-text="O('label.ttestSignedTests')" />
</template>
