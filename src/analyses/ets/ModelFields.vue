<script setup>
// The exponential smoothing model and its transformation, on the screen of its own and in the forecast comparison.
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { etsModelProblem, etsModelValues, notPositive } from './model-choice.js';

const props = defineProps({
  id: { type: String, required: true }, // the beginning of the ids: ets, fc-ets
  frequency: { type: [Number, String], required: true },
  values: { type: Array, required: true },
});
const { etsAdditiveOnly, etsDamped, etsLambda, etsModel, etsRestrict, locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const limits = computed(() => ({ restrict: etsRestrict.value, additiveOnly: etsAdditiveOnly.value }));
const models = computed(() => etsModelValues(O.value, etsModel.value, limits.value));
const modelProblem = computed(() => etsModelProblem(etsModel.value, limits.value, props.frequency, props.values));
const trend = computed(() => etsModel.value[1] !== 'N');
</script>

<template>
  <ChoiceField :id="id + '-model'" name="etsModel" label="etsModel" :values="models">
    <p v-if="modelProblem" class="field-warning" role="status">{{ O(modelProblem) }}</p>
  </ChoiceField>
  <ChoiceField v-if="trend || etsDamped === 'yes'" :id="id + '-damped'" name="etsDamped" label="etsDamped" :values="['auto', 'yes', 'no']">
    <p v-if="!trend" class="field-warning" role="status">{{ O('ets.problem.damped') }}</p>
  </ChoiceField>
  <NumberField :id="id + '-lambda'" name="etsLambda" help="boxCoxLambda" :label-text="O('label.boxCoxLambda')" empty="etsNoTransform">
    <p v-if="etsLambda !== '' && notPositive(values)" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
  </NumberField>
  <CheckField v-if="etsLambda !== ''" :id="id + '-bias-adj'" name="etsForecastBiasAdj" label="etsForecastBiasAdj" help="forecastBiasAdj" />
</template>
