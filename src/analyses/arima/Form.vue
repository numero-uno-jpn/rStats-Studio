<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { notPositive, seriesValues } from '../ets/model-choice.js';

const {
  arimaD, arimaFrequency, arimaLambda, arimaMode, arimaOrderVariable, arimaSeasonalD, arimaSeasonalP, arimaSeasonalQ, arimaStationary, arimaStepwise, arimaValueVariable, dataset, locale,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const LEVELS = [80, 90, 95, 99].map((value) => ({ value, name: `${value}%` }));
const seasonal = computed(() => arimaFrequency.value > 1);
// run.js refuses seasonal orders at a frequency of 1.
const seasonalLeft = computed(() => arimaMode.value !== 'auto' && !seasonal.value && [arimaSeasonalP, arimaSeasonalD, arimaSeasonalQ].some((order) => order.value > 0));
const dropSeasonal = () => { for (const order of [arimaSeasonalP, arimaSeasonalD, arimaSeasonalQ]) order.value = 0; };
const differences = computed(() => Number(arimaD.value) + Number(arimaSeasonalD.value));
const lambdaProblem = computed(() => arimaLambda.value === 'auto' && notPositive(seriesValues(dataset.value, arimaValueVariable.value)));
</script>

<template>
  <ColumnField id="arima-value-variable" name="arimaValueVariable" label="arimaSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[arimaOrderVariable]" />
  <ColumnField id="arima-order-variable" name="arimaOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[arimaValueVariable]" />
  <div class="option-grid">
    <NumberField id="arima-frequency" name="arimaFrequency" label="arimaFrequency" help="seriesFrequency" :min="1" :step="1">
      <p v-if="seasonalLeft" class="field-warning" role="status">{{ O('arima.problem.seasonal') }} <button type="button" class="ui-button ui-button--text" @click="dropSeasonal">{{ O('arima.use.nonseasonal') }}</button></p>
    </NumberField>
    <NumberField id="arima-horizon" name="arimaHorizon" label="arimaForecastHorizon" help="forecastHorizon" :min="1" :step="1" />
  </div>
  <ChoiceField id="arima-mode" name="arimaMode" label="arimaMode" :values="['auto', 'manual']" />
  <template v-if="arimaMode === 'manual'">
    <div class="option-grid arima-orders">
      <NumberField id="arima-p" name="arimaP" :label-text="O('label.arimaP')" :min="0" :step="1" />
      <NumberField id="arima-d" name="arimaD" :label-text="O('label.arimaD')" :min="0" :step="1" />
      <NumberField id="arima-q" name="arimaQ" :label-text="O('label.arimaQ')" :min="0" :step="1" />
    </div>
    <div v-if="seasonal || seasonalLeft" class="option-grid arima-orders">
      <NumberField id="arima-seasonal-p" name="arimaSeasonalP" help="arimaSP" :label-text="O('label.arimaSP')" :min="0" :step="1" />
      <NumberField id="arima-seasonal-d" name="arimaSeasonalD" help="arimaSD" :label-text="O('label.arimaSD')" :min="0" :step="1" />
      <NumberField id="arima-seasonal-q" name="arimaSeasonalQ" help="arimaSQ" :label-text="O('label.arimaSQ')" :min="0" :step="1" />
    </div>
    <CheckField v-if="differences === 0" id="arima-include-mean" name="arimaIncludeMean" label="arimaIncludeMean" />
    <CheckField v-if="differences < 2" id="arima-include-drift" name="arimaIncludeDrift" label="arimaIncludeDrift" />
  </template>
  <ChoiceField id="arima-lambda" name="arimaLambda" label="arimaBoxCox" :values="['none', 'auto']">
    <p v-if="lambdaProblem" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
  </ChoiceField>
  <CheckField v-if="arimaLambda === 'auto'" id="arima-bias-adj" name="arimaBiasAdj" label="arimaBiasAdj" help="forecastBiasAdj" />
  <ChoiceField id="arima-level" name="arimaLevel" label="arimaForecastLevel" help="forecastLevel" :values="LEVELS" />
  <MoreOptions v-if="arimaMode === 'manual'">
    <ChoiceField id="arima-method" name="arimaMethod" label="arimaMethod" :values="['CSS-ML', 'ML', 'CSS']" code />
  </MoreOptions>
  <MoreOptions v-else>
    <ChoiceField id="arima-ic" name="arimaIc" label="arimaInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
    <CheckField id="arima-stepwise" name="arimaStepwise" label="arimaStepwise" />
    <NumberField v-if="arimaStepwise" id="arima-nmodels" name="arimaNmodels" label="arimaSearchLimit" :min="1" :step="1" />
    <NumberField v-else id="arima-max-order" name="arimaMaxOrder" label="arimaMaxOrder" :min="0" :step="1" />
    <div class="option-grid">
      <NumberField id="arima-max-p" name="arimaMaxP" help="arimaMax" :label-text="O('label.arimaMax', { name: 'p' })" :min="0" :step="1" />
      <NumberField id="arima-max-q" name="arimaMaxQ" help="arimaMax" :label-text="O('label.arimaMax', { name: 'q' })" :min="0" :step="1" />
      <template v-if="seasonal">
        <NumberField id="arima-max-seasonal-p" name="arimaMaxSeasonalP" help="arimaMax" :label-text="O('label.arimaMax', { name: 'P' })" :min="0" :step="1" />
        <NumberField id="arima-max-seasonal-q" name="arimaMaxSeasonalQ" help="arimaMax" :label-text="O('label.arimaMax', { name: 'Q' })" :min="0" :step="1" />
      </template>
    </div>
    <CheckField id="arima-stationary" name="arimaStationary" label="arimaStationary" />
    <template v-if="!arimaStationary">
      <ChoiceField id="arima-unit-root-test" name="arimaTest" label="arimaUnitRootTest" help="unitRootTest" set="unitRootTest" :values="['kpss', 'adf', 'pp']" />
      <ChoiceField v-if="seasonal" id="arima-seasonal-test" name="arimaSeasonalTest" label="arimaSeasonalTest" help="seasonalDiffTest" set="seasonalDiffTest" :values="['seas', 'ocsb']" />
      <div class="option-grid">
        <NumberField id="arima-max-d" name="arimaMaxD" label="arimaMaxDifferencing" :min="0" :step="1" />
        <NumberField v-if="seasonal" id="arima-max-seasonal-d" name="arimaMaxSeasonalD" label="arimaMaxSeasonalDifferencing" help="arimaMaxD" :min="0" :step="1" />
      </div>
      <CheckField id="arima-allow-drift" name="arimaAllowDrift" label="arimaAllowDrift" />
    </template>
    <CheckField id="arima-allow-mean" name="arimaAllowMean" label="arimaAllowMean" />
  </MoreOptions>
</template>

<style scoped>
/* p, d, q in one row. */
.arima-orders { grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); }
</style>
