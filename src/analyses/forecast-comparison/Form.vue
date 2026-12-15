<script setup>
import { inject } from 'vue';
import AnalysisVariablePicker from '../../components/AnalysisVariablePicker.vue';

// Settings form moved unchanged from App.vue; values come from App's analysisContext.
const {
  arimaAllowDrift, arimaAllowMean, arimaAlpha, arimaApproximation, arimaAutoD, arimaAutoSeasonalD, arimaBiasAdj, arimaD, arimaIc, arimaIncludeConstant, arimaIncludeDrift, arimaIncludeMean, arimaLambda, arimaMaxD, arimaMaxOrder, arimaMaxP, arimaMaxQ, arimaMaxSeasonalD, arimaMaxSeasonalP, arimaMaxSeasonalQ, arimaMethod, arimaNmodels, arimaP, arimaQ, arimaSeasonal, arimaSeasonalD, arimaSeasonalP, arimaSeasonalQ, arimaSeasonalTest, arimaStartP, arimaStartQ, arimaStartSeasonalP, arimaStartSeasonalQ, arimaStationary, arimaStepwise, arimaTest, dataset, etsAdditiveOnly, etsAllowMultiplicativeTrend, etsAlpha, etsBeta, etsDamped, etsForecastBiasAdj, etsGamma, etsIc, etsLambda, etsModel, etsModelChoices, etsNmse, etsNpaths, etsOptCrit, etsPhi, etsRestrict, etsSeed, forecastCompareAlternative, forecastCompareAvailableMethods, forecastCompareCrostonAlpha, forecastCompareDrift, forecastCompareFrequency, forecastCompareFutureXreg, forecastCompareHoltDamped, forecastCompareHoltExponential, forecastCompareHoltInitial, forecastCompareHorizon, forecastCompareHwDamped, forecastCompareHwInitial, forecastCompareHwSeasonal, forecastCompareInitialWindow, forecastCompareLevel, forecastCompareModels, forecastCompareOrderVariable, forecastComparePower, forecastCompareReference, forecastCompareSesAlpha, forecastCompareSesInitial, forecastCompareTslmSeason, forecastCompareTslmTrend, forecastCompareValueVariable, forecastCompareXregVariables, loadArimaComparisonExample, loadArimaXregComparisonExample, loadCrostonExample, loadEtsComparisonExample, loadForecastComparisonExample, loadTslmExample, locale, numericColumnVariables, t,
} = inject('analysisContext');
</script>

<template>
    <div class="form-field"><label for="fc-value-variable">{{ t('etsSeriesVariable') }}</label><AnalysisVariablePicker id="fc-value-variable" v-model="forecastCompareValueVariable" :variables="numericColumnVariables.filter(v => v.role !== 'id')" :dataset="dataset" :locale="locale" /></div>
    <div class="form-field"><label for="fc-order-variable">{{ t('arimaOrder') }}</label><select id="fc-order-variable" v-model="forecastCompareOrderVariable"><option value="">{{ t('arimaWorksheetOrder') }}</option><option v-for="v in dataset.variables.filter(v => v.id !== forecastCompareValueVariable && v.role !== 'id')" :key="v.id" :value="v.id">{{ v.name }}</option></select></div>
    <div class="form-grid two-columns">
      <div class="form-field"><label for="fc-frequency">{{ t('etsFrequency') }}</label><input id="fc-frequency" v-model.number="forecastCompareFrequency" type="number" min="1" step="1"></div>
      <div class="form-field"><label for="fc-horizon">{{ t('etsForecastHorizon') }}</label><input id="fc-horizon" v-model.number="forecastCompareHorizon" type="number" min="1" step="1"></div>
      <div class="form-field"><label for="fc-initial-window">{{ t('tscvInitialWindow') }}</label><input id="fc-initial-window" v-model.number="forecastCompareInitialWindow" type="number" min="2" step="1"></div>
      <div class="form-field"><label for="fc-level">{{ t('arimaForecastLevel') }}</label><select id="fc-level" v-model.number="forecastCompareLevel"><option :value="80">80%</option><option :value="90">90%</option><option :value="95">95%</option><option :value="99">99%</option></select></div>
    </div>
    <div class="form-field"><span class="form-label">{{ t('forecastCompareModels') }}</span>
      <div class="checkbox-grid">
        <label v-for="method in forecastCompareAvailableMethods" :key="method" class="checkbox-field"><input v-model="forecastCompareModels" type="checkbox" :value="method"> {{ method==='croston-sba'?'Croston SBA':method==='croston-sbj'?'Croston SBJ':method }}</label>
      </div>
    </div>
    <div class="form-grid two-columns">
      <div class="form-field"><label for="fc-reference">{{ t('forecastCompareReference') }}</label><select id="fc-reference" v-model="forecastCompareReference"><option v-for="method in forecastCompareModels" :key="method" :value="method">{{ method==='croston-sba'?'Croston SBA':method==='croston-sbj'?'Croston SBJ':method }}</option></select></div>
      <div class="form-field"><label for="fc-alternative">{{ t('forecastCompareAlternative') }}</label><select id="fc-alternative" v-model="forecastCompareAlternative"><option value="two.sided">two.sided</option><option value="less">less</option><option value="greater">greater</option></select></div>
      <div class="form-field"><label for="fc-power">{{ t('forecastComparePower') }}</label><input id="fc-power" v-model.number="forecastComparePower" type="number" min="0.1" step="0.1"></div>
    </div>
    <template v-if="forecastCompareModels.some(method => method.startsWith('croston'))">
      <div class="form-field"><label for="fc-croston-alpha">{{ t('forecastCompareCrostonAlpha') }}</label><input id="fc-croston-alpha" v-model.number="forecastCompareCrostonAlpha" type="number" min="0" max="1" step="0.01"></div>
      <p class="form-hint">{{ t('forecastCompareCrostonHint') }}</p>
    </template>
    <template v-if="forecastCompareModels.includes('arima') || forecastCompareModels.includes('auto-arima')">
      <template v-if="forecastCompareModels.includes('arima')">
        <div class="form-grid three-columns">
          <div class="form-field"><label for="fc-arima-p">p</label><input id="fc-arima-p" v-model.number="arimaP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-d">d</label><input id="fc-arima-d" v-model.number="arimaD" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-q">q</label><input id="fc-arima-q" v-model.number="arimaQ" type="number" min="0" step="1"></div>
        </div>
        <div class="form-grid three-columns">
          <div class="form-field"><label for="fc-arima-sp">P</label><input id="fc-arima-sp" v-model.number="arimaSeasonalP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-sd">D</label><input id="fc-arima-sd" v-model.number="arimaSeasonalD" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-sq">Q</label><input id="fc-arima-sq" v-model.number="arimaSeasonalQ" type="number" min="0" step="1"></div>
        </div>
        <div class="form-field"><label for="fc-arima-method">{{ t('arimaMethod') }}</label><select id="fc-arima-method" v-model="arimaMethod"><option value="CSS-ML">CSS-ML</option><option value="ML">ML</option><option value="CSS">CSS</option></select></div>
        <label class="checkbox-field"><input v-model="arimaIncludeMean" type="checkbox"> {{ t('arimaIncludeMean') }}</label>
        <label class="checkbox-field"><input v-model="arimaIncludeDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label>
        <div class="form-field"><label for="fc-arima-constant">{{ t('forecastCompareArimaConstant') }}</label><select id="fc-arima-constant" v-model="arimaIncludeConstant"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
      </template>
      <template v-if="forecastCompareModels.includes('auto-arima')">
        <div class="form-field"><label for="fc-arima-ic">{{ t('arimaInformationCriterion') }}</label><select id="fc-arima-ic" v-model="arimaIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
        <label class="checkbox-field"><input v-model="arimaStepwise" type="checkbox"> {{ t('arimaStepwise') }}</label>
        <label class="checkbox-field"><input v-model="arimaApproximation" type="checkbox"> {{ t('arimaApproximation') }}</label>
        <label class="checkbox-field"><input v-model="arimaSeasonal" type="checkbox"> {{ t('forecastCompareArimaSeasonal') }}</label>
        <div class="form-grid three-columns">
          <div class="form-field"><label for="fc-arima-nmodels">{{ t('arimaSearchLimit') }}</label><input id="fc-arima-nmodels" v-model.number="arimaNmodels" type="number" min="1" step="1"></div>
          <div class="form-field"><label for="fc-arima-alpha">{{ t('forecastCompareArimaAlpha') }}</label><input id="fc-arima-alpha" v-model.number="arimaAlpha" type="number" min="0.01" max="0.1" step="0.01"></div>
          <div class="form-field"><label for="fc-arima-d-auto">{{ t('forecastCompareArimaFixedD') }}</label><input id="fc-arima-d-auto" v-model="arimaAutoD" type="number" min="0" step="1" :placeholder="t('automatic')"></div>
          <div class="form-field"><label for="fc-arima-D-auto">{{ t('forecastCompareArimaFixedSeasonalD') }}</label><input id="fc-arima-D-auto" v-model="arimaAutoSeasonalD" type="number" min="0" step="1" :placeholder="t('automatic')"></div>
          <div class="form-field"><label for="fc-arima-start-p">start p</label><input id="fc-arima-start-p" v-model.number="arimaStartP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-start-q">start q</label><input id="fc-arima-start-q" v-model.number="arimaStartQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-start-P">start P</label><input id="fc-arima-start-P" v-model.number="arimaStartSeasonalP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-start-Q">start Q</label><input id="fc-arima-start-Q" v-model.number="arimaStartSeasonalQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-p">max p</label><input id="fc-arima-max-p" v-model.number="arimaMaxP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-q">max q</label><input id="fc-arima-max-q" v-model.number="arimaMaxQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-P">max P</label><input id="fc-arima-max-P" v-model.number="arimaMaxSeasonalP" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-Q">max Q</label><input id="fc-arima-max-Q" v-model.number="arimaMaxSeasonalQ" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-order">{{ t('arimaMaxOrder') }}</label><input id="fc-arima-max-order" v-model.number="arimaMaxOrder" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-d">{{ t('arimaMaxDifferencing') }}</label><input id="fc-arima-max-d" v-model.number="arimaMaxD" type="number" min="0" step="1"></div>
          <div class="form-field"><label for="fc-arima-max-D">{{ t('arimaMaxSeasonalDifferencing') }}</label><input id="fc-arima-max-D" v-model.number="arimaMaxSeasonalD" type="number" min="0" step="1"></div>
        </div>
        <div class="form-grid two-columns">
          <div class="form-field"><label for="fc-arima-test">{{ t('arimaUnitRootTest') }}</label><select id="fc-arima-test" v-model="arimaTest"><option value="kpss">KPSS</option><option value="adf">ADF</option><option value="pp">Phillips-Perron</option></select></div>
          <div class="form-field"><label for="fc-arima-seasonal-test">{{ t('arimaSeasonalTest') }}</label><select id="fc-arima-seasonal-test" v-model="arimaSeasonalTest"><option value="seas">Seasonal strength</option><option value="ocsb">OCSB</option></select></div>
        </div>
        <label class="checkbox-field"><input v-model="arimaStationary" type="checkbox"> {{ t('arimaStationary') }}</label>
        <label class="checkbox-field"><input v-model="arimaAllowMean" type="checkbox"> {{ t('arimaAllowMean') }}</label>
        <label class="checkbox-field"><input v-model="arimaAllowDrift" type="checkbox"> {{ t('arimaAllowDrift') }}</label>
      </template>
      <div class="form-field"><label for="fc-arima-lambda">{{ t('arimaBoxCox') }}</label><select id="fc-arima-lambda" v-model="arimaLambda"><option value="none">{{ t('none') }}</option><option value="auto">{{ t('automatic') }}</option></select></div>
      <label class="checkbox-field"><input v-model="arimaBiasAdj" type="checkbox"> {{ t('arimaBiasAdj') }}</label>
      <div class="form-field">
        <label>{{ t('forecastCompareXregVariables') }}</label>
        <div v-for="variable in numericColumnVariables.filter(variable => variable.id !== forecastCompareValueVariable && variable.role !== 'id')" :key="variable.id" class="checkbox-field">
          <input v-model="forecastCompareXregVariables" type="checkbox" :value="variable.id"> {{ variable.name }}
        </div>
      </div>
      <div v-if="forecastCompareXregVariables.length" class="form-field">
        <label for="fc-arima-future-xreg">{{ t('forecastCompareFutureXreg') }}</label>
        <textarea id="fc-arima-future-xreg" v-model="forecastCompareFutureXreg" rows="6" :placeholder="t('forecastCompareFutureXregPlaceholder')"></textarea>
        <p class="form-hint">{{ t('forecastCompareFutureXregHint') }} {{ forecastCompareXregVariables.map(id => dataset.variables.find(variable => variable.id === id)?.name || id).join(', ') }}</p>
      </div>
      <p class="form-hint">{{ t('forecastCompareArimaHint') }}</p>
    </template>
    <template v-if="forecastCompareModels.includes('ets')">
      <div class="form-field"><label for="fc-ets-model">{{ t('etsModel') }}</label><select id="fc-ets-model" v-model="etsModel"><option value="ZZZ">ZZZ — {{ t('etsAutomatic') }}</option><option v-for="model in etsModelChoices.filter(value => value !== 'ZZZ')" :key="model" :value="model">{{ model }}</option></select></div>
      <div class="form-field"><label for="fc-ets-damped">{{ t('etsDamped') }}</label><select id="fc-ets-damped" v-model="etsDamped"><option value="auto">{{ t('automatic') }}</option><option value="yes">{{ t('yes') }}</option><option value="no">{{ t('no') }}</option></select></div>
      <div class="form-grid two-columns">
        <div class="form-field"><label for="fc-ets-ic">{{ t('etsInformationCriterion') }}</label><select id="fc-ets-ic" v-model="etsIc"><option value="aicc">AICc</option><option value="aic">AIC</option><option value="bic">BIC</option></select></div>
        <div class="form-field"><label for="fc-ets-optcrit">{{ t('etsEstimationCriterion') }}</label><select id="fc-ets-optcrit" v-model="etsOptCrit"><option value="lik">{{ t('etsLikelihood') }}</option><option value="mse">{{ t('etsOneStepMse') }}</option></select></div>
        <div class="form-field"><label for="fc-ets-nmse">{{ t('etsNmse') }}</label><input id="fc-ets-nmse" v-model.number="etsNmse" type="number" min="1" max="30" step="1"></div>
        <div class="form-field"><label for="fc-ets-lambda">{{ t('etsBoxCoxLambda') }}</label><input id="fc-ets-lambda" v-model="etsLambda" type="number" step="any" :placeholder="t('etsNoTransform')"></div>
        <div class="form-field"><label for="fc-ets-alpha">alpha ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-alpha" v-model="etsAlpha" type="number" min="0" max="1" step="any"></div>
        <div class="form-field"><label for="fc-ets-beta">beta ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-beta" v-model="etsBeta" type="number" min="0" max="1" step="any"></div>
        <div class="form-field"><label for="fc-ets-gamma">gamma ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-gamma" v-model="etsGamma" type="number" min="0" max="1" step="any"></div>
        <div class="form-field"><label for="fc-ets-phi">phi ({{ t('etsOptionalFixed') }})</label><input id="fc-ets-phi" v-model="etsPhi" type="number" min="0" max="1" step="any"></div>
        <div class="form-field"><label for="fc-ets-npaths">{{ t('etsSimulationPaths') }}</label><input id="fc-ets-npaths" v-model="etsNpaths" type="number" min="1" step="1"></div>
        <div class="form-field"><label for="fc-ets-seed">{{ t('etsRandomSeed') }}</label><input id="fc-ets-seed" v-model="etsSeed" type="number" step="1" min="-2147483647" max="2147483647"></div>
      </div>
      <label class="checkbox-field"><input v-model="etsAdditiveOnly" type="checkbox"> {{ t('etsAdditiveOnly') }}</label>
      <label class="checkbox-field"><input v-model="etsAllowMultiplicativeTrend" type="checkbox"> {{ t('etsAllowMultiplicativeTrend') }}</label>
      <label class="checkbox-field"><input v-model="etsRestrict" type="checkbox"> {{ t('etsRestrictModels') }}</label>
      <label class="checkbox-field"><input v-model="etsForecastBiasAdj" type="checkbox"> {{ t('etsForecastBiasAdj') }}</label>
    </template>
    <template v-if="forecastCompareModels.includes('tslm')">
      <label class="checkbox-field"><input v-model="forecastCompareTslmTrend" type="checkbox"> {{ t('forecastCompareTslmTrend') }}</label>
      <label class="checkbox-field"><input v-model="forecastCompareTslmSeason" type="checkbox"> {{ t('forecastCompareTslmSeason') }}</label>
      <p class="form-hint">{{ t('forecastCompareTslmHint') }}</p>
    </template>
    <template v-if="forecastCompareModels.includes('rwf')"><label class="checkbox-field"><input v-model="forecastCompareDrift" type="checkbox"> {{ t('arimaIncludeDrift') }}</label></template>
    <template v-if="forecastCompareModels.includes('ses')">
      <div class="form-field"><label for="fc-ses-initial">{{ t('forecastCompareInitial') }} (SES)</label><select id="fc-ses-initial" v-model="forecastCompareSesInitial"><option value="optimal">optimal</option><option value="simple">simple</option></select></div>
      <div class="form-field"><label for="fc-ses-alpha">{{ t('forecastCompareAlpha') }}</label><input id="fc-ses-alpha" v-model="forecastCompareSesAlpha" type="number" min="0" max="1" step="0.01" placeholder="blank = estimate"></div>
    </template>
    <template v-if="forecastCompareModels.includes('holt')">
      <div class="form-field"><label for="fc-holt-initial">{{ t('forecastCompareInitial') }} (Holt)</label><select id="fc-holt-initial" v-model="forecastCompareHoltInitial"><option value="optimal">optimal</option><option value="simple">simple</option></select></div>
      <label class="checkbox-field"><input v-model="forecastCompareHoltDamped" type="checkbox"> {{ t('etsDamped') }}</label>
      <label class="checkbox-field"><input v-model="forecastCompareHoltExponential" type="checkbox"> {{ t('forecastCompareExponential') }}</label>
    </template>
    <template v-if="forecastCompareModels.includes('hw')">
      <div class="form-field"><label for="fc-hw-initial">{{ t('forecastCompareInitial') }} (Holt-Winters)</label><select id="fc-hw-initial" v-model="forecastCompareHwInitial"><option value="optimal">optimal</option><option value="simple">simple</option></select></div>
      <div class="form-field"><label for="fc-hw-seasonal">{{ t('forecastCompareSeasonal') }}</label><select id="fc-hw-seasonal" v-model="forecastCompareHwSeasonal"><option value="additive">additive</option><option value="multiplicative">multiplicative</option></select></div>
      <label class="checkbox-field"><input v-model="forecastCompareHwDamped" type="checkbox"> {{ t('etsDamped') }}</label>
    </template>
    <p class="form-hint">{{ t('forecastCompareHint') }}</p>
    <button type="button" class="secondary-button" @click="loadForecastComparisonExample">{{ t('forecastCompareLoadExample') }}</button>
    <button type="button" class="secondary-button" @click="loadArimaComparisonExample">{{ t('forecastCompareArimaExample') }}</button>
    <button type="button" class="secondary-button" @click="loadArimaXregComparisonExample">{{ t('forecastCompareArimaXregExample') }}</button>
    <button type="button" class="secondary-button" @click="loadEtsComparisonExample">{{ t('forecastCompareEtsExample') }}</button>
    <button type="button" class="secondary-button" @click="loadTslmExample">{{ t('forecastCompareTslmExample') }}</button>
    <button type="button" class="secondary-button" @click="loadCrostonExample">{{ t('forecastCompareIntermittentExample') }}</button>
</template>
