<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  categoricalVariables, cumincCencode, cumincGroupVariable, cumincRho, cumincStatusLevels, cumincStatusVariable, cumincStrataVariable, cumincTimeVariable, cumincTimes, dataset, locale, numericVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="cuminc-time-variable">{{ t('survivalTime') }}</label><AnalysisVariablePicker id="cuminc-time-variable" v-model="cumincTimeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-disabled="true" :empty-label="t('variable')" /></div>
    <div class="form-field"><label for="cuminc-status-variable">{{ t('cumincStatus') }}</label><AnalysisVariablePicker id="cuminc-status-variable" v-model="cumincStatusVariable" :variables="dataset.variables.filter(v => v.id !== cumincTimeVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="cuminc-cencode">{{ t('cumincCencode') }}</label><select id="cuminc-cencode" v-model="cumincCencode"><option v-for="level in cumincStatusLevels" :key="level" :value="level">{{ level }}</option></select></div>
    <div class="form-field"><label for="cuminc-group-variable">{{ t('cumincGroup') }}</label><select id="cuminc-group-variable" v-model="cumincGroupVariable"><option value="">{{ t('none') }}</option><option v-for="v in categoricalVariables.filter(v => v.id !== cumincStatusVariable && v.id !== cumincTimeVariable)" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="cuminc-strata-variable">{{ t('cumincStrata') }}</label><AnalysisVariablePicker id="cuminc-strata-variable" v-model="cumincStrataVariable" :variables="categoricalVariables.filter(v => v.id !== cumincStatusVariable && v.id !== cumincTimeVariable && v.id !== cumincGroupVariable)" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
    <div v-if="cumincGroupVariable" class="form-field"><label for="cuminc-rho">{{ t('survivalRho') }}</label><input id="cuminc-rho" v-model.number="cumincRho" type="number" step="any"><small>{{ t('cumincRhoHint') }}</small></div>
    <div class="form-field"><label for="cuminc-times">{{ t('cumincTimes') }}</label><input id="cuminc-times" v-model="cumincTimes" type="text" :placeholder="t('coxSurvivalTimesPlaceholder')"><small>{{ t('cumincTimesHint') }}</small></div>
    <p class="form-hint">{{ t('cumincStatusHint') }}</p>
</template>
