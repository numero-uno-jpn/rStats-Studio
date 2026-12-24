<script setup>
// How an exponential smoothing model is chosen and fitted. `of` is the beginning of the names of the settings: "ets", which the
// forecast comparison shares, or "tscv" for the cross-validation.
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import ChoiceField from '../../components/fields/ChoiceField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({
  id: { type: String, required: true },
  of: { type: String, default: 'ets' },
  nmse: { type: Boolean, default: true },
});
const context = inject('analysisContext');
const O = computed(() => optionText(context.locale.value));
const at = (name) => context[props.of + name].value;
const trend = computed(() => at('Model')[1] !== 'N');
</script>

<template>
  <ChoiceField :id="id + '-ic'" :name="of + 'Ic'" label="etsInformationCriterion" help="modelCriterion" set="modelCriterion" :values="['aicc', 'aic', 'bic']" />
  <CheckField :id="id + '-restrict'" :name="of + 'Restrict'" help="etsRestrict" :label-text="O('label.etsRestrict')" />
  <CheckField :id="id + '-additive-only'" :name="of + 'AdditiveOnly'" help="etsAdditiveOnly" :label-text="O('label.etsAdditiveOnly')" />
  <CheckField v-if="at('Model')[1] === 'Z' && !at('AdditiveOnly')" :id="id + '-multiplicative-trend'" :name="of + 'AllowMultiplicativeTrend'" help="etsAllowMultiplicativeTrend" :label-text="O('label.etsAllowMultiplicativeTrend')" />
  <ChoiceField :id="id + '-opt-crit'" :name="of + 'OptCrit'" label="etsEstimationCriterion" help="etsOptCrit" set="etsOptCrit" :values="['lik', 'mse']" />
  <div class="option-grid">
    <NumberField :id="id + '-alpha'" :name="of + 'Alpha'" help="etsAlpha" :label-text="O('label.etsAlpha')" :min="0.0001" :max="0.9999" empty="automatic" />
    <NumberField v-if="trend || at('Beta') !== ''" :id="id + '-beta'" :name="of + 'Beta'" help="etsBeta" :label-text="O('label.etsBeta')" :min="0.0001" :max="0.9999" empty="automatic" />
    <NumberField v-if="!at('Model').endsWith('N') || at('Gamma') !== ''" :id="id + '-gamma'" :name="of + 'Gamma'" help="etsGamma" :label-text="O('label.etsGamma')" :min="0.0001" :max="0.9999" empty="automatic" />
    <NumberField v-if="(trend && at('Damped') !== 'no') || at('Phi') !== ''" :id="id + '-phi'" :name="of + 'Phi'" help="etsPhi" :label-text="O('label.etsPhi')" :min="0.8" :max="0.98" empty="automatic" />
  </div>
  <NumberField v-if="nmse" :id="id + '-nmse'" :name="of + 'Nmse'" label="etsNmse" help="etsNmse" :min="1" :max="30" :step="1" />
  <!-- The intervals of the forecast; a cross-validation has none. -->
  <div v-if="of === 'ets'" class="option-grid">
    <NumberField :id="id + '-npaths'" name="etsNpaths" :label-text="O('label.etsNpaths')" :min="1" :step="1" empty="automatic" />
    <NumberField :id="id + '-seed'" name="etsSeed" label="etsRandomSeed" :min="-2147483647" :max="2147483647" :step="1" empty="automatic" />
  </div>
</template>
