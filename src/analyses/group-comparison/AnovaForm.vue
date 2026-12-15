<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  anovaPostHoc, anovaVarEqual, categoricalVariables, dataset, groupVariable, locale, numericVariables, outcomeVariable, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="group-variable">{{ t('group') }}</label><AnalysisVariablePicker id="group-variable" v-model="groupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="anova-variance">{{ t('anovaVarianceMethod') }}</label><select id="anova-variance" v-model="anovaVarEqual"><option :value="false">{{ t('anovaWelch') }}</option><option :value="true">{{ t('anovaClassical') }}</option></select></div>
    <div class="form-field"><label for="anova-posthoc">{{ t('anovaPostHoc') }}</label><select id="anova-posthoc" v-model="anovaPostHoc"><option value="games-howell">{{ t('anovaGamesHowell') }}</option><option value="tukey" :disabled="!anovaVarEqual">{{ t('anovaTukey') }}</option><option value="none">{{ t('none') }}</option></select></div>
    <p class="field-hint">{{ t(anovaVarEqual ? 'anovaClassicalHint' : 'anovaWelchHint') }}</p>
</template>
