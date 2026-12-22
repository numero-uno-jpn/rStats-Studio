<script setup>
import { computed, inject, ref } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { etsModelProblem, etsModelValues, notPositive, seriesValues } from '../ets/model-choice.js';

const {
  dataset, locale, tscvAdditiveOnly, tscvArimaD, tscvArimaMode, tscvArimaSeasonalD, tscvArimaSeasonalP, tscvArimaSeasonalQ, tscvAutoStationary, tscvAutoStepwise, tscvDamped, tscvFamily, tscvFrequency, tscvLambda, tscvModel, tscvOrderVariable, tscvRestrict, tscvValueVariable,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const values = computed(() => seriesValues(dataset.value, tscvValueVariable.value));

const limits = computed(() => ({ restrict: tscvRestrict.value, additiveOnly: tscvAdditiveOnly.value }));
const models = computed(() => etsModelValues(O.value, tscvModel.value, limits.value));
const modelProblem = computed(() => etsModelProblem(tscvModel.value, limits.value, tscvFrequency.value, values.value));
const trend = computed(() => tscvModel.value[1] !== 'N');

const seasonal = computed(() => tscvFrequency.value > 1);
const seasonalLeft = computed(() => !seasonal.value && [tscvArimaSeasonalP, tscvArimaSeasonalD, tscvArimaSeasonalQ].some((order) => order.value > 0));
const dropSeasonal = () => { for (const order of [tscvArimaSeasonalP, tscvArimaSeasonalD, tscvArimaSeasonalQ]) order.value = 0; };
const differences = computed(() => Number(tscvArimaD.value) + Number(tscvArimaSeasonalD.value));

// The setting is one text: '' (none), "auto" (ARIMA only) or a number.
const entering = ref(false);
const lambdaMode = computed({
  get: () => (String(tscvLambda.value).trim().toLowerCase() === 'auto' ? 'auto' : tscvLambda.value !== '' || entering.value ? 'number' : 'none'),
  set: (next) => { entering.value = next === 'number'; tscvLambda.value = { none: '', auto: 'auto', number: '0' }[next]; },
});
// Emptied while typing, the field stays.
const setLambda = (next) => { entering.value = true; tscvLambda.value = String(next); };
const lambdaModes = computed(() => ['none', ...(tscvFamily.value === 'arima' || lambdaMode.value === 'auto' ? ['auto'] : []), 'number']);
const lambdaProblem = computed(() => (lambdaMode.value === 'auto' && tscvFamily.value === 'ets' ? 'series.problem.lambdaAuto' : lambdaMode.value !== 'none' && notPositive(values.value) ? 'series.problem.positive' : ''));
</script>

<template>
  <ColumnField id="tscv-value-variable" name="tscvValueVariable" label="etsSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[tscvOrderVariable]" />
  <ColumnField id="tscv-order-variable" name="tscvOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[tscvValueVariable]" />
  <div class="option-grid">
    <NumberField id="tscv-frequency" name="tscvFrequency" label="etsFrequency" help="seriesFrequency" :min="1" :step="1" />
    <NumberField id="tscv-horizon" name="tscvHorizon" label="etsForecastHorizon" help="validationHorizon" :min="1" :step="1" />
    <NumberField id="tscv-initial-window" name="tscvInitialWindow" label="tscvInitialWindow" help="validationWindow" :min="2" :step="1" />
  </div>
  <ChoiceField id="tscv-family" name="tscvFamily" label="tscvModelFamily" :values="['ets', 'arima']" />
  <template v-if="tscvFamily === 'ets'">
    <ChoiceField id="tscv-model" name="tscvModel" label="etsModel" help="etsModel" :values="models">
      <p v-if="modelProblem" class="field-warning" role="status">{{ O(modelProblem) }}</p>
    </ChoiceField>
    <ChoiceField v-if="trend || tscvDamped === 'yes'" id="tscv-damped" name="tscvDamped" label="etsDamped" help="etsDamped" set="etsDamped" :values="['auto', 'yes', 'no']">
      <p v-if="!trend" class="field-warning" role="status">{{ O('ets.problem.damped') }}</p>
    </ChoiceField>
  </template>
  <template v-else>
    <ChoiceField id="tscv-arima-mode" name="tscvArimaMode" label="tscvArimaMode" help="arimaMode" set="arimaMode" :values="['auto', 'manual']" />
    <template v-if="tscvArimaMode === 'manual'">
      <div class="option-grid arima-orders">
        <NumberField id="tscv-arima-p" name="tscvArimaP" help="arimaP" :label-text="O('label.arimaP')" :min="0" :step="1" />
        <NumberField id="tscv-arima-d" name="tscvArimaD" help="arimaD" :label-text="O('label.arimaD')" :min="0" :step="1" />
        <NumberField id="tscv-arima-q" name="tscvArimaQ" help="arimaQ" :label-text="O('label.arimaQ')" :min="0" :step="1" />
      </div>
      <p v-if="seasonalLeft" class="field-warning tscv-warning" role="status">{{ O('arima.problem.seasonal') }} <button type="button" class="ui-button ui-button--text" @click="dropSeasonal">{{ O('arima.use.nonseasonal') }}</button></p>
      <div v-if="seasonal || seasonalLeft" class="option-grid arima-orders">
        <NumberField id="tscv-seasonal-p" name="tscvArimaSeasonalP" help="arimaSP" :label-text="O('label.arimaSP')" :min="0" :step="1" />
        <NumberField id="tscv-seasonal-d" name="tscvArimaSeasonalD" help="arimaSD" :label-text="O('label.arimaSD')" :min="0" :step="1" />
        <NumberField id="tscv-seasonal-q" name="tscvArimaSeasonalQ" help="arimaSQ" :label-text="O('label.arimaSQ')" :min="0" :step="1" />
      </div>
      <CheckField v-if="differences === 0" id="tscv-include-mean" name="tscvIncludeMean" label="arimaIncludeMean" help="arimaIncludeMean" />
      <CheckField v-if="differences < 2" id="tscv-include-drift" name="tscvIncludeDrift" label="arimaIncludeDrift" help="arimaIncludeDrift" />
    </template>
  </template>
  <ChoiceField id="tscv-lambda-mode" v-model="lambdaMode" label="arimaBoxCox" help="arimaLambda" set="tscvLambdaMode" :values="lambdaModes">
    <p v-if="lambdaProblem" class="field-warning" role="status">{{ O(lambdaProblem) }}</p>
  </ChoiceField>
  <NumberField v-if="lambdaMode === 'number'" id="tscv-lambda" name="tscvLambda" :model-value="tscvLambda" @update:model-value="setLambda" help="boxCoxLambda" :label-text="O('label.boxCoxLambda')" empty="etsNoTransform" />
  <MoreOptions v-if="tscvFamily === 'ets'">
    <ChoiceField id="tscv-ic" name="tscvIc" label="etsInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
    <CheckField id="tscv-restrict" name="tscvRestrict" help="etsRestrict" :label-text="O('label.etsRestrict')" />
    <CheckField id="tscv-additive-only" name="tscvAdditiveOnly" help="etsAdditiveOnly" :label-text="O('label.etsAdditiveOnly')" />
  </MoreOptions>
  <MoreOptions v-else-if="tscvArimaMode === 'manual'">
    <ChoiceField id="tscv-arima-method" name="tscvArimaMethod" label="arimaMethod" help="arimaMethod" set="arimaMethod" :values="['CSS-ML', 'ML', 'CSS']" code />
  </MoreOptions>
  <MoreOptions v-else>
    <ChoiceField id="tscv-auto-ic" name="tscvAutoIc" label="arimaInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
    <CheckField id="tscv-auto-stepwise" name="tscvAutoStepwise" label="arimaStepwise" help="arimaStepwise" />
    <CheckField id="tscv-auto-approximation" name="tscvAutoApproximation" label="arimaApproximation" help="arimaApproximation" />
    <NumberField v-if="tscvAutoStepwise" id="tscv-auto-nmodels" name="tscvAutoNmodels" label="arimaNmodels" help="arimaNmodels" :min="4" :step="1" />
    <NumberField v-else id="tscv-auto-max-order" name="tscvAutoMaxOrder" label="arimaMaxOrder" help="arimaMaxOrder" :min="0" :step="1" />
    <div class="option-grid">
      <NumberField id="tscv-auto-max-p" name="tscvAutoMaxP" help="arimaMax" :label-text="O('label.arimaMax', { name: 'p' })" :min="0" :step="1" />
      <NumberField id="tscv-auto-max-q" name="tscvAutoMaxQ" help="arimaMax" :label-text="O('label.arimaMax', { name: 'q' })" :min="0" :step="1" />
      <template v-if="seasonal">
        <NumberField id="tscv-auto-max-sp" name="tscvAutoMaxSeasonalP" help="arimaMax" :label-text="O('label.arimaMax', { name: 'P' })" :min="0" :step="1" />
        <NumberField id="tscv-auto-max-sq" name="tscvAutoMaxSeasonalQ" help="arimaMax" :label-text="O('label.arimaMax', { name: 'Q' })" :min="0" :step="1" />
      </template>
    </div>
    <CheckField id="tscv-auto-stationary" name="tscvAutoStationary" label="arimaStationary" help="arimaStationary" />
    <template v-if="!tscvAutoStationary">
      <ChoiceField id="tscv-auto-test" name="tscvAutoTest" label="arimaUnitRootTest" help="unitRootTest" set="unitRootTest" :values="['kpss', 'adf', 'pp']" />
      <NumberField id="tscv-auto-alpha" name="tscvAutoAlpha" label="stationAlpha" help="unitRootAlpha" :min="0.01" :max="0.1" :step="0.01" />
      <ChoiceField v-if="seasonal" id="tscv-auto-seasonal-test" name="tscvAutoSeasonalTest" label="arimaSeasonalTest" help="seasonalDiffTest" set="seasonalDiffTest" :values="['seas', 'ocsb']" />
      <div class="option-grid">
        <NumberField id="tscv-auto-max-d" name="tscvAutoMaxD" label="arimaMaxD" help="arimaMaxD" :min="0" :step="1" />
        <NumberField v-if="seasonal" id="tscv-auto-max-sd" name="tscvAutoMaxSeasonalD" label="arimaMaxSeasonalD" help="arimaMaxD" :min="0" :step="1" />
      </div>
      <CheckField id="tscv-auto-allow-drift" name="tscvAutoAllowDrift" label="arimaAllowDrift" help="arimaAllowDrift" />
    </template>
    <CheckField id="tscv-auto-allow-mean" name="tscvAutoAllowMean" label="arimaAllowMean" help="arimaAllowMean" />
  </MoreOptions>
</template>

<style scoped>
/* p, d, q in one row. */
.arima-orders { grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); }
.tscv-warning { margin: 0 0 12px; max-width: 40rem; }
</style>
