<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  categoricalVariables, dataset, groupVariable, locale, nonparametricAdjust, nonparametricAlternative, nonparametricConfInt, nonparametricConfLevel, nonparametricCorrect, nonparametricExact, nonparametricGroupCount, nonparametricMu, nonparametricNemenyiDist, nonparametricPostHoc, nonparametricTolRoot, numericVariables, outcomeVariable, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="group-variable">{{ t('group') }}</label><AnalysisVariablePicker id="group-variable" v-model="groupVariable" :variables="categoricalVariables" :dataset="dataset" :locale="locale" /></div>
    <template v-if="nonparametricGroupCount===2">
      <div class="form-field"><label for="nonparametric-alternative">{{ t('ttestAlternative') }}</label><select id="nonparametric-alternative" v-model="nonparametricAlternative"><option value="two.sided">{{ t('ttestTwoSided') }}</option><option value="less">{{ t('ttestLess') }}</option><option value="greater">{{ t('ttestGreater') }}</option></select></div>
      <div class="form-field"><label for="nonparametric-mu">{{ t('ttestNullDifference') }}</label><input id="nonparametric-mu" v-model.number="nonparametricMu" type="number" step="any"></div>
      <div class="form-field"><label for="nonparametric-exact">{{ t('correlationExact') }}</label><select id="nonparametric-exact" v-model="nonparametricExact"><option value="auto">{{ t('correlationExactAuto') }}</option><option value="exact">{{ t('correlationExactYes') }}</option><option value="approximate">{{ t('correlationExactNo') }}</option></select></div>
      <div class="form-field"><label for="nonparametric-correct">{{ t('nonparametricCorrection') }}</label><select id="nonparametric-correct" v-model="nonparametricCorrect"><option value="true">{{ t('nonparametricCorrectionDefault') }}</option><option value="false">{{ t('nonparametricCorrectionNone') }}</option><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></div>
      <label class="checkbox-field"><input id="nonparametric-conf-int" v-model="nonparametricConfInt" type="checkbox"> {{ t('nonparametricConfInt') }}</label>
      <template v-if="nonparametricConfInt">
        <div class="form-field"><label for="nonparametric-confidence">{{ t('ttestConfidence') }}</label><input id="nonparametric-confidence" v-model.number="nonparametricConfLevel" type="number" min="0.001" max="0.999" step="any"></div>
        <div class="form-field"><label for="nonparametric-tol-root">{{ t('nonparametricTolRoot') }}</label><input id="nonparametric-tol-root" v-model.number="nonparametricTolRoot" type="number" min="0.0000001" step="any"></div>
      </template>
      <p class="field-hint">{{ t('nonparametricWilcoxonHint') }}</p>
    </template>
    <template v-else-if="nonparametricGroupCount>2">
      <div class="form-field"><label for="nonparametric-posthoc">{{ t('nonparametricPostHoc') }}</label><select id="nonparametric-posthoc" v-model="nonparametricPostHoc"><option value="dunn">{{ t('nonparametricDunn') }}</option><option value="conover">{{ t('nonparametricConover') }}</option><option value="nemenyi">{{ t('nonparametricNemenyi') }}</option><option value="none">{{ t('none') }}</option></select></div>
      <div v-if="['dunn','conover'].includes(nonparametricPostHoc)" class="form-field"><label for="nonparametric-adjust">{{ t('nonparametricAdjust') }}</label><select id="nonparametric-adjust" v-model="nonparametricAdjust"><option value="auto">{{ t('correlationExactAuto') }}</option><option v-if="nonparametricPostHoc==='conover'" value="single-step">single-step</option><option value="holm">Holm</option><option value="hochberg">Hochberg</option><option value="hommel">Hommel</option><option value="bonferroni">Bonferroni</option><option value="BH">Benjamini–Hochberg</option><option value="BY">Benjamini–Yekutieli</option><option value="fdr">FDR</option><option value="none">{{ t('none') }}</option></select></div>
      <div v-if="nonparametricPostHoc==='nemenyi'" class="form-field"><label for="nonparametric-nemenyi-dist">{{ t('nonparametricNemenyiDist') }}</label><select id="nonparametric-nemenyi-dist" v-model="nonparametricNemenyiDist"><option value="Tukey">{{ t('nonparametricNemenyiTukey') }}</option><option value="Chisquare">{{ t('nonparametricNemenyiChisq') }}</option></select></div>
      <p class="field-hint">{{ t('nonparametricKruskalHint') }}</p>
    </template>
</template>
