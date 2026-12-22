<script setup>
import { formulaAliases } from '../../services/analysisData.js';
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, locale, numericVariables, ordinalContrasts, ordinalFormula, ordinalLevels, ordinalMaxit, ordinalMethod, ordinalNaAction, ordinalOffset, ordinalPlotAt, ordinalPlotFrom, ordinalPlotN, ordinalPlotTo, ordinalPlotType, ordinalPlotVariable, ordinalPredictorVariables, ordinalReltol, ordinalResponseVariable, ordinalStart, ordinalWeights, outcomeVariable, predictorVariable, regressionConfidence, regressionContrasts, regressionEmmAdjust, regressionEmmAdvancedOptionsJson, regressionEmmAlpha, regressionEmmByVariable, regressionEmmComparisonAdjust, regressionEmmComparisons, regressionEmmEnabled, regressionEmmLevel, regressionEmmType, regressionEmmVariables, regressionEmmWeights, regressionFactorVariables, regressionFormula, regressionIntercept, regressionLevels, regressionModelType, regressionNaAction, regressionWeights, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="regression-model-type">{{ t('regressionModelType') }}</label><select id="regression-model-type" v-model="regressionModelType"><option value="linear">{{ t('regressionLinearModel') }}</option><option value="ordinal">{{ t('regressionOrdinalLogistic') }}</option></select></div>
    <template v-if="regressionModelType==='ordinal'">
      <div class="form-field"><label for="ordinal-response">{{ t('ordinalResponseVariable') }}</label><AnalysisVariablePicker id="ordinal-response" v-model="ordinalResponseVariable" :variables="dataset.variables.filter(v => v.role !== 'id' && (v.role === 'nominal' || v.role === 'ordinal' || ['factor','text'].includes(v.type)))" :dataset="dataset" :locale="locale" /></div>
      <div class="form-field"><label for="ordinal-predictors">{{ t('ordinalPredictorVariables') }}</label><select id="ordinal-predictors" v-model="ordinalPredictorVariables" multiple size="5"><option v-for="v in dataset.variables.filter(v => v.id !== ordinalResponseVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-field"><label for="ordinal-method">{{ t('ordinalMethod') }}</label><select id="ordinal-method" v-model="ordinalMethod"><option value="logistic">logistic</option><option value="probit">probit</option><option value="cloglog">cloglog</option><option value="loglog">loglog</option><option value="cauchit">cauchit</option></select></div>
      <div class="form-field"><label for="ordinal-na-action">{{ t('ordinalNaAction') }}</label><select id="ordinal-na-action" v-model="ordinalNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
      <div class="form-field"><label for="ordinal-weights">{{ t('ordinalWeights') }}</label><AnalysisVariablePicker id="ordinal-weights" v-model="ordinalWeights" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
      <div class="form-field"><label for="ordinal-offset">{{ t('ordinalOffset') }}</label><AnalysisVariablePicker id="ordinal-offset" v-model="ordinalOffset" :variables="numericVariables" :dataset="dataset" :locale="locale" :allow-empty="true" :empty-label="t('none')" /></div>
      <div class="form-grid two-columns"><div class="form-field"><label for="ordinal-maxit">{{ t('ordinalMaxit') }}</label><input id="ordinal-maxit" v-model.number="ordinalMaxit" type="number" min="1" step="1"></div><div class="form-field"><label for="ordinal-reltol">{{ t('ordinalReltol') }}</label><input id="ordinal-reltol" v-model.number="ordinalReltol" type="number" min="0.000000000000001" step="any"></div></div>
      <div class="form-field"><label for="ordinal-start">{{ t('ordinalStart') }}</label><input id="ordinal-start" v-model="ordinalStart" type="text" placeholder="comma-separated numbers"></div>
      <div class="form-field"><label for="ordinal-formula">{{ t('ordinalFormula') }}</label><textarea id="ordinal-formula" v-model="ordinalFormula" rows="2" spellcheck="false"></textarea><small>{{ t('ordinalFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="{ variable: v, alias } in formulaAliases(dataset)" :key="v.id">{{ alias }} = {{ v.label || v.name }}</span></div></div>
      <details class="advanced-options"><summary>{{ t('advancedOptions') }}</summary>
        <div class="form-field"><label for="ordinal-levels">{{ t('ordinalLevels') }}</label><textarea id="ordinal-levels" v-model="ordinalLevels" rows="2" spellcheck="false"></textarea><small>{{ t('ordinalLevelsHint') }}</small></div>
        <div class="form-field"><label for="ordinal-contrasts">{{ t('ordinalContrasts') }}</label><textarea id="ordinal-contrasts" v-model="ordinalContrasts" rows="2" spellcheck="false"></textarea></div>
      </details>
      <h4>{{ t('ordinalProbabilityPlot') }}</h4>
      <div class="form-field"><label for="ordinal-plot-variable">{{ t('ordinalPlotVariable') }}</label><select id="ordinal-plot-variable" v-model="ordinalPlotVariable"><option v-for="v in dataset.variables.filter(v => ordinalPredictorVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
      <div class="form-grid two-columns"><div class="form-field"><label for="ordinal-plot-type">{{ t('ordinalPlotType') }}</label><select id="ordinal-plot-type" v-model="ordinalPlotType"><option value="prob">probability</option><option value="cum.prob">cumulative probability</option></select></div><div class="form-field"><label for="ordinal-plot-n">{{ t('ordinalPlotN') }}</label><input id="ordinal-plot-n" v-model.number="ordinalPlotN" type="number" min="2" step="1"></div></div>
      <div v-if="['number','integer'].includes(dataset.variables.find(v => v.id === ordinalPlotVariable)?.type)" class="form-grid two-columns"><div class="form-field"><label for="ordinal-plot-from">{{ t('ordinalPlotFrom') }}</label><input id="ordinal-plot-from" v-model="ordinalPlotFrom" type="number" step="any" :placeholder="t('automatic')"></div><div class="form-field"><label for="ordinal-plot-to">{{ t('ordinalPlotTo') }}</label><input id="ordinal-plot-to" v-model="ordinalPlotTo" type="number" step="any" :placeholder="t('automatic')"></div></div>
      <div class="form-field"><label for="ordinal-plot-at">{{ t('ordinalPlotAt') }}</label><textarea id="ordinal-plot-at" v-model="ordinalPlotAt" rows="2" spellcheck="false"></textarea><small>{{ t('ordinalPlotAtHint') }}</small></div>
      <p class="form-hint">{{ t('ordinalHint') }}</p>
    </template>
    <template v-else>
    <div class="form-field"><label for="outcome-variable">{{ t('dependent') }}</label><AnalysisVariablePicker id="outcome-variable" v-model="outcomeVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="predictor-variable">{{ t('predictor') }}</label><AnalysisVariablePicker id="predictor-variable" v-model="predictorVariable" :variables="numericVariables" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="regression-confidence">{{ t('regressionConfidence') }}</label><input id="regression-confidence" v-model.number="regressionConfidence" type="number" min="0.001" max="0.999" step="any"></div>
    <div class="form-field"><label for="regression-weights">{{ t('regressionWeights') }}</label><select id="regression-weights" v-model="regressionWeights"><option value="">{{ t('none') }}</option><option v-for="v in numericVariables" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
    <div class="form-field"><label for="regression-na-action">{{ t('regressionNaAction') }}</label><select id="regression-na-action" v-model="regressionNaAction"><option value="omit">omit</option><option value="exclude">exclude</option><option value="fail">fail</option></select></div>
    <small class="field-hint">{{ t('regressionNaActionHint') }}</small>
    <div v-if="regressionFactorVariables.length" class="form-field regression-factor-options">
      <strong>{{ t('regressionFactorOptions') }}</strong>
      <small>{{ t('regressionFactorOptionsHint') }}</small>
      <div v-for="v in regressionFactorVariables" :key="v.id" class="regression-factor-option">
        <label :for="'regression-contrast-' + v.id">{{ v.label || v.name }} ({{ formulaAliases(dataset).find((item) => item.variable.id === v.id)?.alias }})</label>
        <select :id="'regression-contrast-' + v.id" v-model="regressionContrasts[v.id]"><option value="">{{ t('regressionDefaultContrast') }}</option><option value="contr.treatment">contr.treatment</option><option value="contr.sum">contr.sum</option><option value="contr.helmert">contr.helmert</option></select>
        <label :for="'regression-levels-' + v.id">{{ t('regressionLevels') }}</label>
        <input :id="'regression-levels-' + v.id" v-model="regressionLevels[v.id]" type="text" :placeholder="v.levels?.join(',') || ''">
        <small>{{ t('regressionLevelOrderHint') }}</small>
      </div>
    </div>
    <label class="checkbox-field"><input id="regression-intercept" v-model="regressionIntercept" type="checkbox" :disabled="Boolean(regressionFormula.trim())"> {{ t('regressionIntercept') }}</label>
    <div class="form-field"><label for="regression-formula">{{ t('formula') }}</label><textarea id="regression-formula" v-model="regressionFormula" rows="3" spellcheck="false"></textarea><small>{{ t('regressionFormulaHint') }}</small><div class="formula-aliases"><strong>{{ t('formulaAliases') }}</strong><span v-for="{ variable: v, alias } in formulaAliases(dataset)" :key="v.id">{{ alias }} = {{ v.label || v.name }}</span></div></div>
    <section class="regression-emm-options">
      <label class="checkbox-field"><input id="regression-emm-enabled" v-model="regressionEmmEnabled" type="checkbox"> {{ t('regressionEmmEnabled') }}</label>
      <template v-if="regressionEmmEnabled">
        <div class="form-field"><label for="regression-emm-variables">{{ t('regressionEmmVariables') }}</label><select id="regression-emm-variables" v-model="regressionEmmVariables" multiple :size="Math.min(4, Math.max(2, regressionFactorVariables.length))"><option v-for="v in regressionFactorVariables" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select><small>{{ t('regressionEmmVariablesHint') }}</small></div>
        <div class="form-field"><label for="regression-emm-by">{{ t('regressionEmmBy') }}</label><select id="regression-emm-by" v-model="regressionEmmByVariable"><option value="">{{ t('none') }}</option><option v-for="v in regressionFactorVariables.filter(v => !regressionEmmVariables.includes(v.id))" :key="v.id" :value="v.id">{{ v.label || v.name }}</option></select></div>
        <div class="form-grid two-columns">
          <div class="form-field"><label for="regression-emm-weights">{{ t('regressionEmmWeights') }}</label><select id="regression-emm-weights" v-model="regressionEmmWeights"><option v-for="value in ['equal','proportional','outer','cells','flat']" :key="value" :value="value">{{ value }}</option></select></div>
          <div class="form-field"><label for="regression-emm-level">{{ t('regressionEmmLevel') }}</label><input id="regression-emm-level" v-model.number="regressionEmmLevel" type="number" min="0.001" max="0.999" step="0.01"></div>
          <div class="form-field"><label for="regression-emm-type">{{ t('regressionEmmType') }}</label><select id="regression-emm-type" v-model="regressionEmmType"><option value="link">link</option><option value="response">response</option></select></div>
          <div class="form-field"><label for="regression-emm-adjust">{{ t('regressionEmmAdjust') }}</label><select id="regression-emm-adjust" v-model="regressionEmmAdjust"><option v-for="value in ['none','tukey','scheffe','sidak','bonferroni']" :key="value" :value="value">{{ value }}</option></select></div>
        </div>
        <label class="checkbox-field"><input id="regression-emm-comparisons" v-model="regressionEmmComparisons" type="checkbox"> {{ t('regressionEmmComparisons') }}</label>
        <details class="advanced-options"><summary>{{ t('advancedOptions') }}</summary>
          <div class="form-field"><label for="regression-emm-advanced-options">{{ t('regressionEmmAdvancedOptions') }}</label><textarea id="regression-emm-advanced-options" v-model="regressionEmmAdvancedOptionsJson" rows="3" spellcheck="false"></textarea><small>{{ t('regressionEmmAdvancedOptionsHint') }}</small></div>
        </details>
        <div v-if="regressionEmmComparisons" class="form-grid two-columns">
          <div class="form-field"><label for="regression-emm-comparison-adjust">{{ t('regressionEmmComparisonAdjust') }}</label><select id="regression-emm-comparison-adjust" v-model="regressionEmmComparisonAdjust"><option v-for="value in ['tukey','scheffe','sidak','bonferroni','holm','none']" :key="value" :value="value">{{ value }}</option></select></div>
          <div class="form-field"><label for="regression-emm-alpha">{{ t('regressionEmmAlpha') }}</label><input id="regression-emm-alpha" v-model.number="regressionEmmAlpha" type="number" min="0.001" max="0.999" step="0.01"></div>
        </div>
      </template>
    </section>
    </template>
</template>
