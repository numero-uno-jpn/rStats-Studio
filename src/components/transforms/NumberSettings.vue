<script setup>
// Settings of "Transform numbers": which function, and what a logarithm or a change of units needs.
import { computed } from 'vue';
import { transformText } from '../../i18n/data-transform.js';
import { LOG_FUNCTIONS, POWER_FUNCTIONS, TIME_UNITS, WHOLE_COLUMN_FUNCTIONS } from '../../services/transforms/operations.js';

const params = defineModel({ type: Object, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  power: { type: Object, default: null }, // of the result: { lambda, confInt }
});
const T = computed(() => transformText(props.locale));
const GROUPS = [
  ['shape', ['log10', 'ln', 'log2', 'sqrt', 'square', 'reciprocal', ...POWER_FUNCTIONS]],
  ['scale', ['standardize', 'center', 'divideSd', 'range01', 'rank']],
  ['other', ['abs', 'timeUnit']],
];
const number = (value) => new Intl.NumberFormat(props.locale, { maximumFractionDigits: 2 }).format(value);
const holds = (value) => props.power.confInt[0] <= value && value <= props.power.confInt[1];
const set = (patch) => { params.value = { ...params.value, ...patch }; };
</script>

<template>
  <fieldset class="transform-choices">
    <legend>{{ T('function') }}</legend>
    <div v-for="[group, functions] in GROUPS" :key="group">
      <h4>{{ T('group.' + group) }}</h4>
      <label v-for="fn in functions" :key="fn"><input type="radio" name="transform-function" :value="fn" :checked="params.fn === fn" @change="set({ fn })"> {{ T('fn.' + fn) }}</label>
    </div>
  </fieldset>
  <div v-if="LOG_FUNCTIONS.includes(params.fn)" class="transform-field">
    <label for="transform-add">{{ T('add') }}</label>
    <input id="transform-add" class="transform-input is-number" type="number" step="any" min="0" :value="params.add" aria-describedby="transform-add-note" @input="set({ add: Number($event.target.value) || 0 })">
    <p id="transform-add-note" class="transform-note">{{ T('addNote') }}</p>
  </div>
  <div v-else-if="params.fn === 'timeUnit'" class="transform-field">
    <div class="transform-pair">
      <label>{{ T('from') }} <select class="transform-input" :value="params.from" @change="set({ from: $event.target.value })"><option v-for="unit in TIME_UNITS" :key="unit" :value="unit">{{ T('unit.' + unit) }}</option></select></label>
      <label>{{ T('to') }} <select class="transform-input" :value="params.to" @change="set({ to: $event.target.value })"><option v-for="unit in TIME_UNITS" :key="unit" :value="unit">{{ T('unit.' + unit) }}</option></select></label>
    </div>
    <p class="transform-note">{{ T('unitNote') }}</p>
  </div>
  <div v-else-if="POWER_FUNCTIONS.includes(params.fn)" class="transform-field">
    <div v-if="power" role="status">
      <p class="transform-power">{{ T('powerResult', { lambda: number(power.lambda), low: number(power.confInt[0]), high: number(power.confInt[1]) }) }}</p>
      <p v-if="holds(1)" class="transform-note">{{ T('powerIsNone') }}</p>
      <p v-else-if="params.fn === 'boxCox' && holds(0)" class="transform-note">{{ T('powerIsLog') }}</p>
    </div>
    <p class="transform-note">{{ T('powerNote') }}</p>
  </div>
  <p v-else-if="WHOLE_COLUMN_FUNCTIONS.includes(params.fn)" class="transform-note">{{ T('wholeColumn') }}</p>
</template>

<style scoped>
.transform-power { margin: 0; font-size: 14px; font-weight: 700; }
</style>
