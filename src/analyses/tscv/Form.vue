<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  dataset, etsModelChoices, loadTscvExample, locale, numericColumnVariables, t, tscvAdditiveOnly, tscvArimaD, tscvArimaMethod, tscvArimaMode, tscvArimaP, tscvArimaQ, tscvArimaSeasonalD, tscvArimaSeasonalP, tscvArimaSeasonalQ, tscvAutoAllowDrift, tscvAutoAllowMean, tscvAutoAlpha, tscvAutoApproximation, tscvAutoIc, tscvAutoMaxD, tscvAutoMaxOrder, tscvAutoMaxP, tscvAutoMaxQ, tscvAutoMaxSeasonalD, tscvAutoMaxSeasonalP, tscvAutoMaxSeasonalQ, tscvAutoNmodels, tscvAutoSeasonalTest, tscvAutoStationary, tscvAutoStepwise, tscvAutoTest, tscvDamped, tscvFamily, tscvFrequency, tscvHorizon, tscvIc, tscvIncludeDrift, tscvIncludeMean, tscvInitialWindow, tscvLambda, tscvModel, tscvOrderVariable, tscvRestrict, tscvValueVariable,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="tscv-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="tscv-value-variable" v-model="tscvValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="tscv-order-variable">{{ t('arimaOrder') }}</label><select id="tscv-order-variable" v-model="tscvOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== tscvValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="tscv-frequency">{{ t('etsFrequency') }}</label><input id="tscv-frequency" v-model.number="tscvFrequency" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="tscv-horizon">{{ t('etsForecastHorizon') }}</label><input id="tscv-horizon" v-model.number="tscvHorizon" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="tscv-initial-window">{{ t('tscvInitialWindow') }}</label><input id="tscv-initial-window" v-model.number="tscvInitialWindow" type="number" min="2" step="1"></div>
    <div class="form-field"><label for="tscv-family">{{ t('tscvModelFamily') }}</label><select id="tscv-family" v-model="tscvFamily"><option value="ets">ETS</option><option value="arima">ARIMA</option></select></div>
    <template v-if="tscvFamily==='ets'">
      <div class="form-field"><label for="tscv-model">{{ t('etsModel') }}</label><select id="tscv-model" v-model="tscvModel"><option value="ZZZ">ZZZ — {{ t('etsAutomatic') }}</option><option v-for="model in etsModelChoices.filter((value) => value !== 'ZZZ')" :key="model" :value="model">{{ model }}</option></select></div>
      <div class="form-field"><label for="tscv-damped">{{ t('etsDamped') }}</label><select id="tscv-damped" v-model="tscvDamped"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
      <div class="form-field"><label for="tscv-ic">{{ t('etsInformationCriterion') }}</label><select id="tscv-ic" v-model="tscvIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
      <label class="checkbox-field"><input v-model="tscvAdditiveOnly" type="checkbox"> {{ t('etsAdditiveOnly') }}</label>
      <label class="checkbox-field"><input v-model="tscvRestrict" type="checkbox"> {{ t('etsRestrictModels') }}</label>
    </template>
    <template v-else>
      <div class="form-field"><label for="tscv-arima-mode">{{ t('tscvArimaMode') }}</label><select id="tscv-arima-mode" v-model="tscvArimaMode"><option value="manual">{{ t('tscvManualArima') }}</option><option value="auto">{{ t('tscvAutomaticArima') }}</option></select></div>
      <template v-if="tscvArimaMode==='manual'">
        <div class="form-grid two-columns">
          <div class="form-field"><label for="tscv-arima-p">p</label><input id="tscv-arima-p" v-model.number="tscvArimaP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-arima-d">d</label><input id="tscv-arima-d" v-model.number="tscvArimaD" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-arima-q">q</label><input id="tscv-arima-q" v-model.number="tscvArimaQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-seasonal-p">P</label><input id="tscv-seasonal-p" v-model.number="tscvArimaSeasonalP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-seasonal-d">D</label><input id="tscv-seasonal-d" v-model.number="tscvArimaSeasonalD" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-seasonal-q">Q</label><input id="tscv-seasonal-q" v-model.number="tscvArimaSeasonalQ" type="number" min="0" step="1"></div>
        </div>
        <div class="form-field"><label for="tscv-arima-method">{{ t('arimaMethod') }}</label><select id="tscv-arima-method" v-model="tscvArimaMethod"><option value="CSS-ML">CSS-ML</option><option value="ML">ML</option><option value="CSS">CSS</option></select></div>
        <label class="checkbox-field"><input v-model="tscvIncludeMean" type="checkbox"> {{ t('arimaIncludeMean') }}</label>
        <label class="checkbox-field"><input v-model="tscvIncludeDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label>
      </template>
      <template v-else>
        <div class="form-field"><label for="tscv-auto-ic">{{ t('arimaInformationCriterion') }}</label><select id="tscv-auto-ic" v-model="tscvAutoIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
        <label class="checkbox-field"><input v-model="tscvAutoStepwise" type="checkbox"> {{ t('arimaStepwise') }}</label>
        <label class="checkbox-field"><input v-model="tscvAutoApproximation" type="checkbox"> {{ t('arimaApproximation') }}</label>
        <div class="form-grid two-columns">
          <div class="form-field"><label for="tscv-auto-nmodels">{{ t('arimaNmodels') }}</label><input id="tscv-auto-nmodels" v-model.number="tscvAutoNmodels" type="number" min="4" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-order">{{ t('arimaMaxOrder') }}</label><input id="tscv-auto-max-order" v-model.number="tscvAutoMaxOrder" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-p">max p</label><input id="tscv-auto-max-p" v-model.number="tscvAutoMaxP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-q">max q</label><input id="tscv-auto-max-q" v-model.number="tscvAutoMaxQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-sp">max P</label><input id="tscv-auto-max-sp" v-model.number="tscvAutoMaxSeasonalP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-sq">max Q</label><input id="tscv-auto-max-sq" v-model.number="tscvAutoMaxSeasonalQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-d">{{ t('arimaMaxD') }}</label><input id="tscv-auto-max-d" v-model.number="tscvAutoMaxD" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="tscv-auto-max-sd">{{ t('arimaMaxSeasonalD') }}</label><input id="tscv-auto-max-sd" v-model.number="tscvAutoMaxSeasonalD" type="number" min="0" step="1"></div>
        </div>
        <div class="form-field"><label for="tscv-auto-test">{{ t('arimaUnitRootTest') }}</label><select id="tscv-auto-test" v-model="tscvAutoTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips–Perron</option></select></div>
        <div class="form-field"><label for="tscv-auto-seasonal-test">{{ t('arimaSeasonalTest') }}</label><select id="tscv-auto-seasonal-test" v-model="tscvAutoSeasonalTest"><option value="seas">{{ t('stationSeasonalityStrength') }}</option><option value="ocsb">OCSB</option></select></div>
        <div class="form-field"><label for="tscv-auto-alpha">{{ t('stationAlpha') }}</label><select id="tscv-auto-alpha" v-model.number="tscvAutoAlpha"><option :value="0.01">0.01</option><option :value="0.05">0.05</option><option :value="0.1">0.10</option></select></div>
        <label class="checkbox-field"><input v-model="tscvAutoStationary" type="checkbox"> {{ t('arimaStationary') }}</label>
        <label class="checkbox-field"><input v-model="tscvAutoAllowMean" type="checkbox"> {{ t('arimaAllowMean') }}</label>
        <label class="checkbox-field"><input v-model="tscvAutoAllowDrift" type="checkbox"> {{ t('arimaAllowDrift') }}</label>
      </template>
    </template>
    <div class="form-field"><label for="tscv-lambda">{{ t('etsBoxCoxLambda') }}</label><input id="tscv-lambda" v-model="tscvLambda" type="text" :placeholder="t('tscvLambdaPlaceholder')"></div>
    <p class="form-hint">{{ t('tscvHint') }}</p>
    <button type="button" class="secondary-button" @click="loadTscvExample">{{ t('tscvLoadExample') }}</button>
</template>
