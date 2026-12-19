<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  analysisVariable, dataset, locale, numericVariables, t,
} = inject('analysisContext');
</script>

<template>
  <div class="form-field"><label for="analysis-variable">{{ t('variable') }}</label><AnalysisVariablePicker id="analysis-variable" v-model="analysisVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
</template>
