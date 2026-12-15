<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, etsAdditiveOnly, etsAllowMultiplicativeTrend, etsAlpha, etsBeta, etsDamped, etsForecastBiasAdj, etsFrequency, etsGamma, etsHorizon, etsIc, etsLambda, etsLevel, etsModel, etsModelChoices, etsNmse, etsNpaths, etsOptCrit, etsOrderVariable, etsPhi, etsRestrict, etsSeed, etsValueVariable, loadEtsExample, locale, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="ets-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="ets-value-variable" v-model="etsValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="ets-order-variable">{{ t('arimaOrder') }}</label><select id="ets-order-variable" v-model="etsOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== etsValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="ets-frequency">{{ t('etsFrequency') }}</label><input id="ets-frequency" v-model.number="etsFrequency" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="ets-horizon">{{ t('etsForecastHorizon') }}</label><input id="ets-horizon" v-model.number="etsHorizon" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="ets-level">{{ t('arimaForecastLevel') }}</label><select id="ets-level" v-model.number="etsLevel"><option :value="80">80%</option><option :value="90">90%</option><option :value="95">95%</option><option :value="99">99%</option></select></div>
    <div class="form-field"><label for="ets-model">{{ t('etsModel') }}</label><select id="ets-model" v-model="etsModel"><option value="ZZZ">ZZZ — {{ t('etsAutomatic') }}</option><option v-for="model in etsModelChoices.filter((value) => value !== 'ZZZ')" :key="model" :value="model">{{ model }}</option></select></div>
    <div class="form-field"><label for="ets-damped">{{ t('etsDamped') }}</label><select id="ets-damped" v-model="etsDamped"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
    <div class="form-field"><label for="ets-ic">{{ t('etsInformationCriterion') }}</label><select id="ets-ic" v-model="etsIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
    <div class="form-field"><label for="ets-opt-crit">{{ t('etsEstimationCriterion') }}</label><select id="ets-opt-crit" v-model="etsOptCrit"><option value="lik">{{ t('etsLikelihood') }}</option><option value="mse">{{ t('etsOneStepMse') }}</option></select></div>
    <div class="form-field"><label for="ets-nmse">{{ t('etsNmse') }}</label><input id="ets-nmse" v-model.number="etsNmse" type="number" min="1" max="30" step="1"></div>
    <div class="form-field"><label for="ets-lambda">{{ t('etsBoxCoxLambda') }}</label><input id="ets-lambda" v-model="etsLambda" type="number" step="any" :placeholder="t('etsNoTransform')"></div>
    <div class="form-grid two-columns">
      <div class="form-field"><label for="ets-alpha">alpha ({{ t('etsOptionalFixed') }})</label><input id="ets-alpha" v-model="etsAlpha" type="number" min="0" max="1" step="any"></div>
      <div class="form-field"><label for="ets-beta">beta ({{ t('etsOptionalFixed') }})</label><input id="ets-beta" v-model="etsBeta" type="number" min="0" max="1" step="any"></div>
      <div class="form-field"><label for="ets-gamma">gamma ({{ t('etsOptionalFixed') }})</label><input id="ets-gamma" v-model="etsGamma" type="number" min="0" max="1" step="any"></div>
      <div class="form-field"><label for="ets-phi">phi ({{ t('etsOptionalFixed') }})</label><input id="ets-phi" v-model="etsPhi" type="number" min="0" max="1" step="any"></div>
    </div>
    <label class="checkbox-field"><input v-model="etsAdditiveOnly" type="checkbox"> {{ t('etsAdditiveOnly') }}</label>
    <label class="checkbox-field"><input v-model="etsAllowMultiplicativeTrend" type="checkbox"> {{ t('etsAllowMultiplicativeTrend') }}</label>
    <label class="checkbox-field"><input v-model="etsRestrict" type="checkbox"> {{ t('etsRestrictModels') }}</label>
    <div class="form-field"><label for="ets-npaths">{{ t('etsSimulationPaths') }}</label><input id="ets-npaths" v-model="etsNpaths" type="number" min="1" step="1" :placeholder="t('etsEngineDefault')"></div>
    <div class="form-field"><label for="ets-seed">{{ t('etsRandomSeed') }}</label><input id="ets-seed" v-model="etsSeed" type="number" step="1" min="-2147483647" max="2147483647" :placeholder="t('etsOptional')"></div>
    <label class="checkbox-field"><input v-model="etsForecastBiasAdj" type="checkbox"> {{ t('etsForecastBiasAdj') }}</label>
    <p class="form-hint">{{ t('etsHint') }}</p>
    <button type="button" class="secondary-button" @click="loadEtsExample">{{ t('etsLoadExample') }}</button>
</template>
