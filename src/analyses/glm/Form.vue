<script setup>
import { formulaAliases } from '../../services/analysisData.js';
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  buildGlmFormula, dataset, glmAnovaTest, glmConfidence, glmConfintTest, glmDispersion, glmEpsilon, glmFactorContrast, glmFamily, glmFormula, glmLevels, glmLink, glmLinkChoices, glmLinkChoicesByFamily, glmMaxit, glmNaAction, glmOffset, glmPower, glmPredictorVariables, glmQuasiVariance, glmResponseVariable, glmShowAnova, glmShowConfint, glmStart, glmTheta, glmWeights, locale, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="glm-response-variable">{{ t('glmResponse') }}</label><AnalysisVariablePicker id="glm-response-variable" v-model="glmResponseVariable" :variables="numericColumnVariables" :dataset="dataset" :locale="locale" /></div>
    <fieldset class="form-field"><legend>{{ t('glmPredictors') }}</legend><label v-for="v in dataset.variables.filter(v => v.id !== glmResponseVariable && v.role !== 'id' && v.type !== 'text')" :key="v.id" class="checkbox-field"><input v-model="glmPredictorVariables" type="checkbox" :value="v.id"> {{ v.name }}</label></fieldset>
    <div class="form-field"><label for="glm-family">{{ t('glmFamily') }}</label><select id="glm-family" v-model="glmFamily"><option v-for="family in Object.keys(glmLinkChoicesByFamily)" :key="family" :value="family">{{ family }}</option></select></div>
    <div class="form-field"><label for="glm-link">{{ t('glmLink') }}</label><select id="glm-link" v-model="glmLink"><option v-for="link in glmLinkChoices" :key="link" :value="link">{{ link }}</option></select></div>
    <div v-if="glmFamily === 'quasi'" class="form-field"><label for="glm-quasi-variance">{{ t('glmQuasiVariance') }}</label><select id="glm-quasi-variance" v-model="glmQuasiVariance"><option v-for="value in ['constant','mu(1-mu)','mu','mu^2','mu^3']" :key="value" :value="value">{{ value }}</option></select></div>
    <div v-if="glmFamily === 'negative.binomial'" class="form-field"><label for="glm-theta">{{ t('glmTheta') }}</label><input id="glm-theta" v-model.number="glmTheta" type="number" min="0.000000000001" step="any"></div>
    <div v-if="glmLink === 'power'" class="form-field"><label for="glm-power">{{ t('glmPower') }}</label><input id="glm-power" v-model.number="glmPower" type="number" step="any"></div>
    <button type="button" class="secondary-button" @click="buildGlmFormula">{{ t('glmBuildFormula') }}</button>
    <div class="form-field"><label for="glm-formula">{{ t('formula') }}</label><textarea id="glm-formula" v-model="glmFormula" rows="3" spellcheck="false"></textarea><small>{{ t('glmFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="{ variable: v, alias } in formulaAliases(dataset)" :key="v.id">{{ alias }} = {{ v.name }}</span></div></div>
    <details class="advanced-options"><summary>{{ t('glmAdvanced') }}</summary>
      <div class="form-field"><label for="glm-weights">{{ t('regressionWeights') }}</label><AnalysisVariablePicker id="glm-weights" v-model="glmWeights" :variables="numericColumnVariables.filter(v => v.id !== glmResponseVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
      <div class="form-field"><label for="glm-offset">{{ t('glmOffset') }}</label><AnalysisVariablePicker id="glm-offset" v-model="glmOffset" :variables="numericColumnVariables.filter(v => v.id !== glmResponseVariable && v.role !== 'id')" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
      <div class="form-field"><label for="glm-na-action">{{ t('regressionNaAction') }}</label><select id="glm-na-action" v-model="glmNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select><small>{{ t('regressionNaActionHint') }}</small></div>
      <div class="form-field"><label for="glm-contrast">{{ t('glmContrasts') }}</label><select id="glm-contrast" v-model="glmFactorContrast"><option value="contr.treatment">contr.treatment</option><option value="contr.sum">contr.sum</option><option value="contr.helmert">contr.helmert</option></select></div>
      <div class="form-field"><label for="glm-start">{{ t('glmStart') }}</label><input id="glm-start" v-model="glmStart" type="text" placeholder="0, 0.1, -0.2"></div>
      <div class="form-field"><label for="glm-levels">{{ t('glmLevels') }}</label><textarea id="glm-levels" v-model="glmLevels" rows="2" spellcheck="false" placeholder='{"v2":["Control","Treatment"]}'></textarea></div>
      <label class="inline-option"><input id="glm-show-confint" v-model="glmShowConfint" type="checkbox"> {{ t('glmShowConfint') }}</label>
      <div v-if="glmShowConfint" class="form-field"><label for="glm-confidence">{{ t('glmConfidence') }}</label><input id="glm-confidence" v-model.number="glmConfidence" type="number" min="0.01" max="0.99" step="0.01"></div>
      <div v-if="glmShowConfint" class="form-field"><label for="glm-confint-test">{{ t('glmConfintTest') }}</label><select id="glm-confint-test" v-model="glmConfintTest"><option value="LRT">LRT</option><option value="Rao">Rao</option></select></div>
      <label class="inline-option"><input id="glm-show-anova" v-model="glmShowAnova" type="checkbox"> {{ t('glmShowAnova') }}</label>
      <div v-if="glmShowAnova" class="form-field"><label for="glm-anova-test">{{ t('glmAnovaTest') }}</label><select id="glm-anova-test" v-model="glmAnovaTest"><option value="default">{{ t('default') }}</option><option value="Chisq">Chisq / LRT</option><option value="Rao">Rao</option><option value="F">F</option><option value="Cp">Cp</option><option value="none">{{ t('none') }}</option></select></div>
      <div v-if="glmShowAnova" class="form-field"><label for="glm-dispersion">{{ t('glmDispersion') }}</label><input id="glm-dispersion" v-model="glmDispersion" type="number" min="0.000000000001" step="any"></div>
      <div class="form-field"><label for="glm-epsilon">{{ t('glmEpsilon') }}</label><input id="glm-epsilon" v-model.number="glmEpsilon" type="number" min="0.000000000001" step="any"></div>
      <div class="form-field"><label for="glm-maxit">{{ t('glmMaxit') }}</label><input id="glm-maxit" v-model.number="glmMaxit" type="number" min="1" step="1"></div>
    </details>
</template>
