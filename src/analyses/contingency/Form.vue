<script setup>
import { computed, inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';
import { CONTINGENCY_TESTS } from '../../services/contingency.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { tableOneLabel } from '../../i18n/table-one.js';

const {
  dataset, contingencyColumnVariable, contingencyDisease, contingencyPositive, contingencyRowVariable, contingencyTest, locale, t,
} = inject('analysisContext');
const OWN_NAMES = { auto: 'contingencyAuto', 'stuart-maxwell': 'contingencyStuartMaxwell', accuracy: 'contingencyAccuracy' };
const levelsOf = (id) => { const variable = dataset.value.variables.find((item) => item.id === id); return variable ? orderedLevels(variable, dataset.value.rows.map((row) => row[variable.name])) : []; };
const testLabel = computed(() => tableOneLabel(locale.value));
const variables = computed(() => dataset.value.variables.filter((variable) => variable.role !== 'id' && (variable.role !== 'continuous' || new Set(dataset.value.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size === 2)));
</script>

<template>
    <div class="form-field"><label for="contingency-row-variable">{{ t('contingencyRow') }}</label><AnalysisVariablePicker id="contingency-row-variable" v-model="contingencyRowVariable" :variables="variables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="contingency-column-variable">{{ t('contingencyColumn') }}</label><AnalysisVariablePicker id="contingency-column-variable" v-model="contingencyColumnVariable" :variables="variables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="contingency-test">{{ t('contingencyTest') }}</label><select id="contingency-test" v-model="contingencyTest">
      <option v-for="test in CONTINGENCY_TESTS" :key="test" :value="test">{{ OWN_NAMES[test] ? t(OWN_NAMES[test]) : testLabel('tableOneTest.' + test) }}</option>
    </select></div>
    <template v-if="contingencyTest === 'accuracy'">
      <div class="form-field"><label for="contingency-positive">{{ t('contingencyPositive') }}</label><select id="contingency-positive" v-model="contingencyPositive"><option v-for="level in levelsOf(contingencyRowVariable)" :key="level" :value="level">{{ level }}</option></select></div>
      <div class="form-field"><label for="contingency-disease">{{ t('contingencyDisease') }}</label><select id="contingency-disease" v-model="contingencyDisease"><option v-for="level in levelsOf(contingencyColumnVariable)" :key="level" :value="level">{{ level }}</option></select></div>
    </template>
    <p v-else class="field-hint">{{ t('contingencyHint') }}</p>
</template>
