<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  categoricalVariables, dataset, groupVariable, locale, method, numericVariables, outcomeVariable, pairedVariable, t, ttestAlternative, ttestConfidence, ttestMode, ttestMu,
} = inject('analysisContext');
</script>

<template>
  <div class="form-field"><label for="ttest-mode">{{ t('ttestMode') }}</label><select id="ttest-mode" v-model="ttestMode"><option value="independent">{{ t('ttestIndependent') }}</option><option value="oneSample">{{ t('ttestOneSample') }}</option><option value="paired">{{ t('ttestPaired') }}</option></select></div>
  <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
  <div v-if="ttestMode==='independent'" class="form-field"><label for="group-variable">{{ t('group') }}</label><AnalysisVariablePicker id="group-variable" v-model="groupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" /></div>
  <div v-if="ttestMode==='paired'" class="form-field"><label for="paired-variable">{{ t('pairedWith') }}</label><AnalysisVariablePicker id="paired-variable" v-model="pairedVariable" :variables="numericVariables.filter(item => item.id !== outcomeVariable)" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('selectVariable')" /></div>
  <div v-if="ttestMode==='independent'" class="form-field"><label for="method">{{ t('method') }}</label><select id="method" v-model="method"><option value="welch">{{ t('welch') }}</option><option value="student">{{ t('student') }}</option></select></div>
  <div class="form-field"><label for="ttest-mu">{{ t(ttestMode==='oneSample' ? 'ttestNullMean' : 'ttestNullDifference') }}</label><input id="ttest-mu" type="number" step="any" v-model.number="ttestMu"></div>
  <div class="form-field"><label for="ttest-alternative">{{ t('ttestAlternative') }}</label><select id="ttest-alternative" v-model="ttestAlternative"><option value="two.sided">{{ t('ttestTwoSided') }}</option><option value="less">{{ t('ttestLess') }}</option><option value="greater">{{ t('ttestGreater') }}</option></select></div>
  <div class="form-field"><label for="ttest-confidence">{{ t('confidenceLevel') }}</label><input id="ttest-confidence" type="number" min="0.5" max="0.9999" step="0.01" v-model.number="ttestConfidence"></div>
</template>
