<script setup>
import { computed, inject, watch } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { orderedLevels } from '../../services/data-definitions.js';
import { usedRows } from '../../services/used-rows.js';

const { dataset, frequencyTestLevel, frequencyVariable, t } = inject('analysisContext');
const levels = computed(() => {
  const variable = dataset.value.variables.find((item) => item.id === frequencyVariable.value);
  if (!variable) return [];
  const found = orderedLevels(variable, usedRows(dataset.value).map((row) => row[variable.name]));
  // A number with two values (0 and 1) is a category here even when it is measured as an amount.
  return variable.role !== 'continuous' || found.length === 2 ? found : [];
});
// A category of another variable is not kept.
watch(frequencyVariable, () => { if (!levels.value.includes(frequencyTestLevel.value)) frequencyTestLevel.value = ''; });
</script>

<template>
  <ColumnField id="frequency-variable" name="frequencyVariable" label="variable" required />
  <template v-if="levels.length">
    <ChoiceField id="frequency-test-level" name="frequencyTestLevel" label="frequencyTestLevel" :values="[{ value: '', name: t('frequencyTestNone') }, ...levels.map((level) => ({ value: level, name: level }))]" />
    <template v-if="frequencyTestLevel">
      <NumberField id="frequency-test-proportion" name="frequencyTestProportion" label="frequencyTestProportion" :min="0.000001" :max="0.999999" />
      <ChoiceField id="frequency-test-alternative" name="frequencyTestAlternative" label="ttestAlternative" help="alternative" set="alternative" :values="['two.sided', 'less', 'greater']" />
      <NumberField id="frequency-test-confidence" name="frequencyTestConfidence" label="confidenceLevel" help="confidence" :min="0.001" :max="0.999" level />
    </template>
  </template>
</template>
