<script setup>
import { computed, inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';
import { CONTINGENCY_TESTS } from '../../services/contingency.js';
import { tableOneLabel } from '../../i18n/table-one.js';

const {
  dataset, contingencyColumnVariable, contingencyRowVariable, contingencyTest, locale, t,
} = inject('analysisContext');
const testLabel = computed(() => tableOneLabel(locale.value));
const variables = computed(() => dataset.value.variables.filter((variable) => variable.role !== 'id' && (variable.role !== 'continuous' || new Set(dataset.value.rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '')).size === 2)));
</script>

<template>
    <div class="form-field"><label for="contingency-row-variable">{{ t('contingencyRow') }}</label><AnalysisVariablePicker id="contingency-row-variable" v-model="contingencyRowVariable" :variables="variables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="contingency-column-variable">{{ t('contingencyColumn') }}</label><AnalysisVariablePicker id="contingency-column-variable" v-model="contingencyColumnVariable" :variables="variables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="contingency-test">{{ t('contingencyTest') }}</label><select id="contingency-test" v-model="contingencyTest">
      <option v-for="test in CONTINGENCY_TESTS" :key="test" :value="test">{{ test === 'auto' ? t('contingencyAuto') : test === 'stuart-maxwell' ? t('contingencyStuartMaxwell') : testLabel('tableOneTest.' + test) }}</option>
    </select></div>
    <p class="field-hint">{{ t('contingencyHint') }}</p>
</template>
