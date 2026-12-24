<script setup>
// The orders of an ARIMA model given by hand, on the screen of its own and in the forecast comparison.
import { computed, inject } from 'vue';
import CheckField from '../../components/fields/CheckField.vue';
import NumberField from '../../components/fields/NumberField.vue';
import { optionText } from '../../i18n/options/index.js';

const props = defineProps({
  id: { type: String, required: true }, // the beginning of the ids: arima, fc-arima
  seasonal: { type: Boolean, required: true },
  terms: { type: Boolean, default: true }, // false when the constant is set otherwise
});
const { arimaD, arimaSeasonalD, arimaSeasonalP, arimaSeasonalQ, locale } = inject('analysisContext');
const O = computed(() => optionText(locale.value));
// run.js refuses seasonal orders at a frequency of 1.
const orders = [arimaSeasonalP, arimaSeasonalD, arimaSeasonalQ];
const seasonalLeft = computed(() => !props.seasonal && orders.some((order) => order.value > 0));
const dropSeasonal = () => { for (const order of orders) order.value = 0; };
const differences = computed(() => Number(arimaD.value) + Number(arimaSeasonalD.value));
</script>

<template>
  <div class="option-grid arima-orders">
    <NumberField :id="id + '-p'" name="arimaP" :label-text="O('label.arimaP')" :min="0" :step="1" />
    <NumberField :id="id + '-d'" name="arimaD" :label-text="O('label.arimaD')" :min="0" :step="1" />
    <NumberField :id="id + '-q'" name="arimaQ" :label-text="O('label.arimaQ')" :min="0" :step="1" />
  </div>
  <p v-if="seasonalLeft" class="field-warning arima-warning" role="status">{{ O('arima.problem.seasonal') }} <button type="button" class="ui-button ui-button--text" @click="dropSeasonal">{{ O('arima.use.nonseasonal') }}</button></p>
  <div v-if="seasonal || seasonalLeft" class="option-grid arima-orders">
    <NumberField :id="id + '-seasonal-p'" name="arimaSeasonalP" help="arimaSP" :label-text="O('label.arimaSP')" :min="0" :step="1" />
    <NumberField :id="id + '-seasonal-d'" name="arimaSeasonalD" help="arimaSD" :label-text="O('label.arimaSD')" :min="0" :step="1" />
    <NumberField :id="id + '-seasonal-q'" name="arimaSeasonalQ" help="arimaSQ" :label-text="O('label.arimaSQ')" :min="0" :step="1" />
  </div>
  <slot />
  <template v-if="terms">
    <CheckField v-if="differences === 0" :id="id + '-include-mean'" name="arimaIncludeMean" label="arimaIncludeMean" />
    <CheckField v-if="differences < 2" :id="id + '-include-drift'" name="arimaIncludeDrift" label="arimaIncludeDrift" />
  </template>
</template>

<style scoped>
.arima-warning { margin: 0; }
</style>
