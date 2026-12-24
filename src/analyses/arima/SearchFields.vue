<script setup>
// How the orders of an ARIMA model are searched. `of` is the beginning of the names of the settings: "arima", which the
// forecast comparison shares, or "tscvAuto" for the cross-validation.
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({
  id: { type: String, required: true },
  of: { type: String, default: 'arima' },
  seasonal: { type: Boolean, required: true },
  fewest: { type: Number, default: 1 }, // models to try
});
const context = inject('analysisContext');
const O = computed(() => optionText(context.locale.value));
const at = (name) => context[props.of + name].value;
const isEmpty = (value) => String(value ?? '').trim() === '';
// arimaAutoD beside arimaD, but tscvAutoD.
const fixedD = computed(() => (props.of === 'arima' ? 'arimaAuto' : props.of));
</script>

<template>
  <ChoiceField :id="id + '-ic'" :name="of + 'Ic'" label="arimaInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
  <CheckField :id="id + '-stepwise'" :name="of + 'Stepwise'" label="arimaStepwise" help="arimaStepwise" />
  <slot />
  <NumberField v-if="at('Stepwise')" :id="id + '-nmodels'" :name="of + 'Nmodels'" label="arimaSearchLimit" help="arimaNmodels" :min="fewest" :step="1" />
  <NumberField v-else :id="id + '-max-order'" :name="of + 'MaxOrder'" label="arimaMaxOrder" help="arimaMaxOrder" :min="0" :step="1" />
  <div class="option-grid">
    <NumberField :id="id + '-max-p'" :name="of + 'MaxP'" help="arimaMax" :label-text="O('label.arimaMax', { name: 'p' })" :min="0" :step="1" />
    <NumberField :id="id + '-max-q'" :name="of + 'MaxQ'" help="arimaMax" :label-text="O('label.arimaMax', { name: 'q' })" :min="0" :step="1" />
    <template v-if="seasonal">
      <NumberField :id="id + '-max-seasonal-p'" :name="of + 'MaxSeasonalP'" help="arimaMax" :label-text="O('label.arimaMax', { name: 'P' })" :min="0" :step="1" />
      <NumberField :id="id + '-max-seasonal-q'" :name="of + 'MaxSeasonalQ'" help="arimaMax" :label-text="O('label.arimaMax', { name: 'Q' })" :min="0" :step="1" />
    </template>
  </div>
  <div v-if="at('Stepwise')" class="option-grid">
    <NumberField :id="id + '-start-p'" :name="of + 'StartP'" help="arimaStart" :label-text="O('label.arimaStart', { name: 'p' })" :min="0" :step="1" />
    <NumberField :id="id + '-start-q'" :name="of + 'StartQ'" help="arimaStart" :label-text="O('label.arimaStart', { name: 'q' })" :min="0" :step="1" />
    <template v-if="seasonal">
      <NumberField :id="id + '-start-seasonal-p'" :name="of + 'StartSeasonalP'" help="arimaStart" :label-text="O('label.arimaStart', { name: 'P' })" :min="0" :step="1" />
      <NumberField :id="id + '-start-seasonal-q'" :name="of + 'StartSeasonalQ'" help="arimaStart" :label-text="O('label.arimaStart', { name: 'Q' })" :min="0" :step="1" />
    </template>
  </div>
  <CheckField :id="id + '-stationary'" :name="of + 'Stationary'" label="arimaStationary" help="arimaStationary" />
  <template v-if="!at('Stationary')">
    <div class="option-grid">
      <NumberField :id="id + '-d-auto'" :name="fixedD + 'D'" label="forecastCompareArimaFixedD" help="arimaFixedD" :min="0" :step="1" empty="automatic" />
      <NumberField v-if="seasonal" :id="id + '-seasonal-d-auto'" :name="fixedD + 'SeasonalD'" label="forecastCompareArimaFixedSeasonalD" help="arimaFixedD" :min="0" :step="1" empty="automatic" />
    </div>
    <template v-if="isEmpty(context[fixedD + 'D'].value)">
      <ChoiceField :id="id + '-test'" :name="of + 'Test'" label="arimaUnitRootTest" help="unitRootTest" set="unitRootTest" :values="['kpss', 'adf', 'pp']" />
      <div class="option-grid">
        <NumberField :id="id + '-alpha'" :name="of + 'Alpha'" label="forecastCompareArimaAlpha" help="unitRootAlpha" :min="0.01" :max="0.1" :step="0.01" />
        <NumberField :id="id + '-max-d'" :name="of + 'MaxD'" label="arimaMaxDifferencing" help="arimaMaxD" :min="0" :step="1" />
      </div>
    </template>
    <template v-if="seasonal && isEmpty(context[fixedD + 'SeasonalD'].value)">
      <ChoiceField :id="id + '-seasonal-test'" :name="of + 'SeasonalTest'" label="arimaSeasonalTest" help="seasonalDiffTest" set="seasonalDiffTest" :values="['seas', 'ocsb']" />
      <NumberField :id="id + '-max-seasonal-d'" :name="of + 'MaxSeasonalD'" label="arimaMaxSeasonalDifferencing" help="arimaMaxD" :min="0" :step="1" />
    </template>
    <CheckField :id="id + '-allow-drift'" :name="of + 'AllowDrift'" label="arimaAllowDrift" help="arimaAllowDrift" />
  </template>
  <CheckField :id="id + '-allow-mean'" :name="of + 'AllowMean'" label="arimaAllowMean" help="arimaAllowMean" />
</template>
