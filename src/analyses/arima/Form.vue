<script setup>
import { inject } from 'vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  arimaAllowDrift, arimaAllowMean, arimaBiasAdj, arimaD, arimaFrequency, arimaHorizon, arimaIc, arimaIncludeDrift, arimaIncludeMean, arimaLambda, arimaLevel, arimaMaxD, arimaMaxOrder, arimaMaxP, arimaMaxQ, arimaMaxSeasonalD, arimaMaxSeasonalP, arimaMaxSeasonalQ, arimaMethod, arimaMode, arimaNmodels, arimaOrderVariable, arimaP, arimaQ, arimaSeasonalD, arimaSeasonalP, arimaSeasonalQ, arimaSeasonalTest, arimaStationary, arimaStepwise, arimaTest, arimaValueVariable, dataset, loadArimaExample, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="arima-mode">{{ t('arimaMode') }}</label><select id="arima-mode" v-model="arimaMode"><option value="manual">{{ t('arimaManual') }}</option><option value="auto">{{ t('arimaAutomatic') }}</option></select></div>
    <div class="form-field"><label for="arima-value-variable">{{ t('arimaSeriesVariable') }}</label><select id="arima-value-variable" v-model="arimaValueVariable"><option value="" disabled>{{ t('variable') }}</option><option v-for="v in numericColumnVariables.filter(v => v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="arima-order-variable">{{ t('arimaOrder') }}</label><select id="arima-order-variable" v-model="arimaOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== arimaValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-field"><label for="arima-frequency">{{ t('arimaFrequency') }}</label><input id="arima-frequency" v-model.number="arimaFrequency" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="arima-horizon">{{ t('arimaForecastHorizon') }}</label><input id="arima-horizon" v-model.number="arimaHorizon" type="number" min="1" step="1"></div>
    <div class="form-field"><label for="arima-level">{{ t('arimaForecastLevel') }}</label><select id="arima-level" v-model.number="arimaLevel"><option :value="80">80%</option><option :value="90">90%</option><option :value="95">95%</option><option :value="99">99%</option></select></div>
    <template v-if="arimaMode==='manual'">
    <div class="form-grid three-columns">
      <div class="form-field"><label for="arima-p">p</label><input id="arima-p" v-model.number="arimaP" type="number" min="0" step="1"></div>
      <div class="form-field"><label for="arima-d">d</label><input id="arima-d" v-model.number="arimaD" type="number" min="0" step="1"></div>
      <div class="form-field"><label for="arima-q">q</label><input id="arima-q" v-model.number="arimaQ" type="number" min="0" step="1"></div>
    </div>
    <div class="form-grid three-columns">
      <div class="form-field"><label for="arima-seasonal-p">P</label><input id="arima-seasonal-p" v-model.number="arimaSeasonalP" type="number" min="0" step="1"></div>
      <div class="form-field"><label for="arima-seasonal-d">D</label><input id="arima-seasonal-d" v-model.number="arimaSeasonalD" type="number" min="0" step="1"></div>
      <div class="form-field"><label for="arima-seasonal-q">Q</label><input id="arima-seasonal-q" v-model.number="arimaSeasonalQ" type="number" min="0" step="1"></div>
    </div>
    <div class="form-field"><label for="arima-method">{{ t('arimaMethod') }}</label><select id="arima-method" v-model="arimaMethod"><option value="CSS-ML">CSS-ML</option><option value="ML">ML</option><option value="CSS">CSS</option></select></div>
    </template>
    <template v-else>
      <div class="form-field"><label for="arima-ic">{{ t('arimaInformationCriterion') }}</label><select id="arima-ic" v-model="arimaIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
      <label class="checkbox-field"><input v-model="arimaStepwise" type="checkbox"> {{ t('arimaStepwise') }}</label>
      <div v-if="arimaStepwise" class="form-field"><label for="arima-nmodels">{{ t('arimaSearchLimit') }}</label><input id="arima-nmodels" v-model.number="arimaNmodels" type="number" min="1" step="1"></div>
      <div class="form-grid three-columns">
        <div class="form-field"><label for="arima-max-p">max p</label><input id="arima-max-p" v-model.number="arimaMaxP" type="number" min="0" step="1"></div>
        <div class="form-field"><label for="arima-max-q">max q</label><input id="arima-max-q" v-model.number="arimaMaxQ" type="number" min="0" step="1"></div>
        <div class="form-field"><label for="arima-max-order">{{ t('arimaMaxOrder') }}</label><input id="arima-max-order" v-model.number="arimaMaxOrder" type="number" min="0" step="1"></div>
      </div>
      <div class="form-grid three-columns">
        <div class="form-field"><label for="arima-max-seasonal-p">max P</label><input id="arima-max-seasonal-p" v-model.number="arimaMaxSeasonalP" type="number" min="0" step="1"></div>
        <div class="form-field"><label for="arima-max-seasonal-q">max Q</label><input id="arima-max-seasonal-q" v-model.number="arimaMaxSeasonalQ" type="number" min="0" step="1"></div>
        <div class="form-field"><label for="arima-max-d">{{ t('arimaMaxDifferencing') }}</label><input id="arima-max-d" v-model.number="arimaMaxD" type="number" min="0" step="1"></div>
      </div>
      <div class="form-field"><label for="arima-max-seasonal-d">{{ t('arimaMaxSeasonalDifferencing') }}</label><input id="arima-max-seasonal-d" v-model.number="arimaMaxSeasonalD" type="number" min="0" step="1"></div>
      <div class="form-field"><label for="arima-unit-root-test">{{ t('arimaUnitRootTest') }}</label><select id="arima-unit-root-test" v-model="arimaTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips-Perron</option></select></div>
      <div class="form-field"><label for="arima-seasonal-test">{{ t('arimaSeasonalTest') }}</label><select id="arima-seasonal-test" v-model="arimaSeasonalTest"><option value="seas">Seasonal strength</option><option value="ocsb">OCSB</option></select></div>
      <label class="checkbox-field"><input v-model="arimaStationary" type="checkbox"> {{ t('arimaStationary') }}</label>
      <label class="checkbox-field"><input v-model="arimaAllowMean" type="checkbox"> {{ t('arimaAllowMean') }}</label>
      <label class="checkbox-field"><input v-model="arimaAllowDrift" type="checkbox"> {{ t('arimaAllowDrift') }}</label>
      <p class="form-hint">{{ t('arimaAutoHint') }}</p>
    </template>
    <div class="form-field"><label for="arima-lambda">{{ t('arimaBoxCox') }}</label><select id="arima-lambda" v-model="arimaLambda"><option value="none">{{ t('none') }}</option><option value="auto">{{ t('automatic') }}</option></select></div>
    <template v-if="arimaMode==='manual'">
      <label class="checkbox-field"><input v-model="arimaIncludeMean" type="checkbox"> {{ t('arimaIncludeMean') }}</label>
      <label class="checkbox-field"><input v-model="arimaIncludeDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label>
    </template>
    <label class="checkbox-field"><input v-model="arimaBiasAdj" type="checkbox"> {{ t('arimaBiasAdj') }}</label>
    <p class="form-hint">{{ t('arimaHint') }}</p>
    <button type="button" class="secondary-button" @click="loadArimaExample">{{ t('arimaLoadExample') }}</button>
</template>
