<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, frequencyVariable, locale, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="frequency-variable">{{ t('variable') }}</label><AnalysisVariablePicker id="frequency-variable" v-model="frequencyVariable" :variables="dataset.variables" :dataset="dataset" :locale="locale" /></div>
</template>
