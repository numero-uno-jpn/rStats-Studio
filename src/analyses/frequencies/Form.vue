<script setup>
import { computed, inject, watch } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';
import { orderedLevels } from '../../services/data-definitions.js';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, frequencyTestLevel, frequencyTestProportion, frequencyVariable, locale, t,
} = inject('analysisContext');
const levels = computed(() => {
  const variable = dataset.value.variables.find((item) => item.id === frequencyVariable.value);
  if (!variable) return [];
  const found = orderedLevels(variable, dataset.value.rows.map((row) => row[variable.name]));
  // A number with two values (0 and 1) is a category here even when it is measured as an amount.
  return variable.role !== 'continuous' || found.length === 2 ? found : [];
});
// A category of another variable is not kept.
watch(frequencyVariable, () => { if (!levels.value.includes(frequencyTestLevel.value)) frequencyTestLevel.value = ''; });
</script>

<template>
    <div class="form-field"><label for="frequency-variable">{{ t('variable') }}</label><AnalysisVariablePicker id="frequency-variable" v-model="frequencyVariable" :variables="dataset.variables" :dataset="dataset" :locale="locale" /></div>
    <template v-if="levels.length">
      <div class="form-field"><label for="frequency-test-level">{{ t('frequencyTestLevel') }}</label><select id="frequency-test-level" v-model="frequencyTestLevel"><option value="">{{ t('frequencyTestNone') }}</option><option v-for="level in levels" :key="level" :value="level">{{ level }}</option></select></div>
      <div v-if="frequencyTestLevel" class="form-field"><label for="frequency-test-proportion">{{ t('frequencyTestProportion') }}</label><input id="frequency-test-proportion" v-model.number="frequencyTestProportion" type="number" min="0" max="1" step="any"></div>
    </template>
</template>
