<script setup>
import { computed, inject } from 'vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import ColumnField from '../../components/fields/ColumnField.vue';
import MoreOptions from '../../components/fields/MoreOptions.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';
import FitFields from './FitFields.vue';
import ModelFields from './ModelFields.vue';
import { seriesValues } from './model-choice.js';

const {
  dataset, etsFrequency, etsOrderVariable, etsValueVariable, locale, t,
} = inject('analysisContext');
const O = computed(() => optionText(locale.value));
const values = computed(() => seriesValues(dataset.value, etsValueVariable.value));
</script>

<template>
  <ColumnField id="ets-value-variable" name="etsValueVariable" label="etsSeriesVariable" help="seriesValue" kind="numeric" required :exclude="[etsOrderVariable]" />
  <ColumnField id="ets-order-variable" name="etsOrderVariable" label="arimaOrder" help="seriesOrder" empty="arimaWorksheetOrder" :exclude="[etsValueVariable]" />
  <div class="option-grid">
    <NumberField id="ets-frequency" name="etsFrequency" label="etsFrequency" help="seriesFrequency" :min="1" :step="1" />
    <NumberField id="ets-horizon" name="etsHorizon" label="etsForecastHorizon" help="forecastHorizon" :min="1" :step="1" />
  </div>
  <ModelFields id="ets" :frequency="etsFrequency" :values="values" />
  <NumberField id="ets-level" name="etsLevel" label="arimaForecastLevel" help="forecastLevel" :min="0.001" :max="0.999" level />
  <p class="option-field-note">{{ O('forecastLevel.band') }}</p>
  <MoreOptions>
    <FitFields id="ets" />
  </MoreOptions>
</template>
