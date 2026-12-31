<script setup>
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import { notPositive, seriesValues } from '../ets/model-choice.js';
import OrderFields from './OrderFields.vue';
import SearchFields from './SearchFields.vue';

const {
  arimaFrequency, arimaLambda, arimaMode, arimaOrderVariable, arimaValueVariable, dataset, locale, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const seasonal = computed(() => arimaFrequency.value > 1);
const lambdaProblem = computed(() => arimaLambda.value === 'auto' && notPositive(seriesValues(dataset.value, arimaValueVariable.value)));
</script>

<template>
  <ColumnField id="arima-value-variable" name="arimaValueVariable" label="arimaSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[arimaOrderVariable]" />
  <ColumnField id="arima-order-variable" name="arimaOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[arimaValueVariable]" />
  <div class="option-grid">
    <NumberField id="arima-frequency" name="arimaFrequency" label="arimaFrequency" help="seriesFrequency" :min="1" :step="1" />
    <NumberField id="arima-horizon" name="arimaHorizon" label="arimaForecastHorizon" help="forecastHorizon" :min="1" :step="1" />
  </div>
  <ChoiceField id="arima-mode" name="arimaMode" label="arimaMode" :values="['auto', 'manual']" />
  <OrderFields v-if="arimaMode === 'manual'" id="arima" :seasonal="seasonal" />
  <ChoiceField id="arima-lambda" name="arimaLambda" label="arimaBoxCox" :values="['none', 'auto']">
    <p v-if="lambdaProblem" class="field-warning" role="status">{{ O('series.problem.positive') }}</p>
  </ChoiceField>
  <CheckField v-if="arimaLambda === 'auto'" id="arima-bias-adj" name="arimaBiasAdj" label="arimaBiasAdj" help="forecastBiasAdj" />
  <NumberField id="arima-level" name="arimaLevel" label="arimaForecastLevel" help="forecastLevel" :min="0.001" :max="0.999" level />
  <p class="option-field-note">{{ O('forecastLevel.band') }}</p>
  <MoreOptions v-if="arimaMode === 'manual'">
    <ChoiceField id="arima-method" name="arimaMethod" label="arimaMethod" :values="['CSS-ML', 'ML', 'CSS']" code />
  </MoreOptions>
  <MoreOptions v-else>
    <SearchFields id="arima" :seasonal="seasonal">
      <ChoiceField id="arima-approximation" name="arimaSearchApproximation" label="arimaApproximation" help="arimaApproximation" :values="['auto', 'yes', 'no']" />
    </SearchFields>
  </MoreOptions>
</template>

<style scoped>
/* p, d, q in one row. */
.arima-orders { grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); }
</style>
