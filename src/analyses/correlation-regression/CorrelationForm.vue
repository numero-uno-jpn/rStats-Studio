<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  correlationAlternative, correlationConfidence, correlationContinuity, correlationExact, correlationMethod, dataset, locale, numericVariables, outcomeVariable, predictorVariable, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="predictor-variable">{{ t('predictor') }}</label><AnalysisVariablePicker id="predictor-variable" v-model="predictorVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="correlation-method">{{ t('correlationMethod') }}</label><select id="correlation-method" v-model="correlationMethod"><option value="pearson">{{ t('correlationPearson') }}</option><option value="spearman">{{ t('correlationSpearman') }}</option><option value="kendall">{{ t('correlationKendall') }}</option></select></div>
    <div class="form-field"><label for="correlation-alternative">{{ t('ttestAlternative') }}</label><select id="correlation-alternative" v-model="correlationAlternative"><option value="two.sided">{{ t('ttestTwoSided') }}</option><option value="less">{{ t('ttestLess') }}</option><option value="greater">{{ t('ttestGreater') }}</option></select></div>
    <div v-if="correlationMethod==='pearson'" class="form-field"><label for="correlation-confidence">{{ t('confidenceLevel') }}</label><input id="correlation-confidence" v-model.number="correlationConfidence" type="number" min="0.001" max="0.999" step="any"></div>
    <template v-else>
      <div class="form-field"><label for="correlation-exact">{{ t('correlationExact') }}</label><select id="correlation-exact" v-model="correlationExact"><option value="auto">{{ t('correlationExactAuto') }}</option><option value="exact">{{ t('correlationExactYes') }}</option><option value="approximate">{{ t('correlationExactNo') }}</option></select></div>
      <label class="checkbox-field"><input id="correlation-continuity" v-model="correlationContinuity" type="checkbox"> {{ t('correlationContinuity') }}</label>
    </template>
    <p class="field-hint">{{ t(correlationMethod==='pearson' ? 'correlationPearsonHint' : correlationMethod==='spearman' ? 'correlationSpearmanHint' : 'correlationKendallHint') }}</p>
</template>
