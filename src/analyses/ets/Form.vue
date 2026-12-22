<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { etsModelProblem, etsModelValues, notPositive, seriesValues } from './model-choice.js';

const {
  dataset, etsAdditiveOnly, etsBeta, etsDamped, etsFrequency, etsGamma, etsLambda, etsModel, etsOrderVariable, etsPhi, etsRestrict, etsValueVariable, locale,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const LEVELS = [80, 90, 95, 99].map((value) => ({ value, name: `${value}%` }));
const limits = computed(() => ({ restrict: etsRestrict.value, additiveOnly: etsAdditiveOnly.value }));
const models = computed(() => etsModelValues(O.value, etsModel.value, limits.value));
const values = computed(() => seriesValues(dataset.value, etsValueVariable.value));
const modelProblem = computed(() => etsModelProblem(etsModel.value, limits.value, etsFrequency.value, values.value));
const trend = computed(() => etsModel.value[1] !== 'N');
</script>

<template>
  <ColumnField id="ets-value-variable" name="etsValueVariable" label="etsSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[etsOrderVariable]" />
  <ColumnField id="ets-order-variable" name="etsOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[etsValueVariable]" />
  <div class="option-grid">
    <NumberField id="ets-frequency" name="etsFrequency" label="etsFrequency" help="seriesFrequency" :min="1" :step="1" />
    <NumberField id="ets-horizon" name="etsHorizon" label="etsForecastHorizon" help="forecastHorizon" :min="1" :step="1" />
  </div>
  <ChoiceField id="ets-model" name="etsModel" label="etsModel" :values="models">
    <p v-if="modelProblem" class="field-warning" role="status">{{ O(modelProblem) }}</p>
  </ChoiceField>
  <ChoiceField v-if="trend || etsDamped === 'yes'" id="ets-damped" name="etsDamped" label="etsDamped" :values="['auto', 'yes', 'no']">
    <p v-if="!trend" class="field-warning" role="status">{{ O('ets.problem.damped') }}</p>
  </ChoiceField>
  <NumberField id="ets-lambda" name="etsLambda" help="boxCoxLambda" :label-text="O('label.boxCoxLambda')" empty="etsNoTransform">
    <p v-if="etsLambda !== '' && notPositive(values)" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
  </NumberField>
  <CheckField v-if="etsLambda !== ''" id="ets-bias-adj" name="etsForecastBiasAdj" label="etsForecastBiasAdj" help="forecastBiasAdj" />
  <ChoiceField id="ets-level" name="etsLevel" label="arimaForecastLevel" help="forecastLevel" :values="LEVELS" />
  <MoreOptions>
    <ChoiceField id="ets-ic" name="etsIc" label="etsInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
    <CheckField id="ets-restrict" name="etsRestrict" :label-text="O('label.etsRestrict')" />
    <CheckField id="ets-additive-only" name="etsAdditiveOnly" :label-text="O('label.etsAdditiveOnly')" />
    <CheckField v-if="etsModel[1] === 'Z' && !etsAdditiveOnly" id="ets-multiplicative-trend" name="etsAllowMultiplicativeTrend" :label-text="O('label.etsAllowMultiplicativeTrend')" />
    <ChoiceField id="ets-opt-crit" name="etsOptCrit" label="etsEstimationCriterion" :values="['lik', 'mse']" />
    <div class="option-grid">
      <NumberField id="ets-alpha" name="etsAlpha" :label-text="O('label.etsAlpha')" :min="0.0001" :max="0.9999" empty="automatic" />
      <NumberField v-if="trend || etsBeta !== ''" id="ets-beta" name="etsBeta" :label-text="O('label.etsBeta')" :min="0.0001" :max="0.9999" empty="automatic" />
      <NumberField v-if="!etsModel.endsWith('N') || etsGamma !== ''" id="ets-gamma" name="etsGamma" :label-text="O('label.etsGamma')" :min="0.0001" :max="0.9999" empty="automatic" />
      <NumberField v-if="(trend && etsDamped !== 'no') || etsPhi !== ''" id="ets-phi" name="etsPhi" :label-text="O('label.etsPhi')" :min="0.8" :max="0.98" empty="automatic" />
    </div>
    <NumberField id="ets-nmse" name="etsNmse" label="etsNmse" :min="1" :max="30" :step="1" />
    <div class="option-grid">
      <NumberField id="ets-npaths" name="etsNpaths" :label-text="O('label.etsNpaths')" :min="1" :step="1" empty="automatic" />
      <NumberField id="ets-seed" name="etsSeed" label="etsRandomSeed" :min="-2147483647" :max="2147483647" :step="1" empty="automatic" />
    </div>
  </MoreOptions>
</template>
