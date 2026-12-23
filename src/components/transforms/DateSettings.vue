<script setup>
// Settings of "Time between dates": the start and the end, each a column or one fixed date, and how the time is counted.
import { computed } from 'vue';
import AnalysisVariablePicker from '../AnalysisVariablePicker.vue';
import { transformText } from '../../i18n/data-transform.js';
import { DATE_UNITS } from '../../services/transforms/dates.js';

// { start, end: { kind: 'column' | 'fixed', id, date, time }, unit, order, whole, plusOne, absolute }
const params = defineModel({ type: Object, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  dataset: { type: Object, required: true },
  variables: { type: Array, required: true }, // the columns of dates
  order: { type: String, required: true }, // in use
  asksOrder: { type: Boolean, default: false }, // some dates end with the year
});
const T = computed(() => transformText(props.locale));
const set = (patch) => { params.value = { ...params.value, ...patch }; };
const setSide = (side, patch) => set({ [side]: { ...params.value[side], ...patch } });
</script>

<template>
  <fieldset v-for="side in ['start', 'end']" :key="side" class="date-side" :data-side="side">
    <legend>{{ T(side) }}</legend>
    <div class="date-kinds"><label v-for="kind in ['column', 'fixed']" :key="kind"><input type="radio" :name="'transform-' + side" :value="kind" :checked="params[side].kind === kind" @change="setSide(side, { kind })"> {{ T('side.' + kind) }}</label></div>
    <AnalysisVariablePicker v-if="params[side].kind === 'column'" :id="'transform-' + side" :model-value="params[side].id" :variables="variables" :dataset="dataset" :locale="locale" :preview="false" @update:model-value="setSide(side, { id: $event })" />
    <div v-else class="date-fixed">
      <input :id="`transform-${side}-date`" class="transform-input" type="date" :value="params[side].date" :aria-label="`${T(side)}: ${T('fixedDate')}`" @input="setSide(side, { date: $event.target.value })">
      <input :id="`transform-${side}-time`" class="transform-input" type="time" :value="params[side].time" :aria-label="`${T(side)}: ${T('fixedTime')}`" @input="setSide(side, { time: $event.target.value })">
    </div>
  </fieldset>
  <label v-if="asksOrder" class="transform-field">{{ T('dateOrder') }}
    <select id="transform-order" class="transform-input" :value="order" @change="set({ order: $event.target.value })"><option v-for="item in ['dmy', 'mdy']" :key="item" :value="item">{{ T('order.' + item) }}</option></select></label>
  <div class="transform-pair">
    <label class="transform-field">{{ T('unit') }}
      <select id="transform-unit" class="transform-input" :value="params.unit" @change="set({ unit: $event.target.value })"><option v-for="unit in DATE_UNITS" :key="unit" :value="unit">{{ T('unit.' + unit) }}</option></select></label>
    <label class="transform-field">{{ T('fraction') }}
      <select id="transform-whole" class="transform-input" :value="params.whole ? 'whole' : 'decimals'" @change="set({ whole: $event.target.value === 'whole' })"><option v-for="item in ['whole', 'decimals']" :key="item" :value="item">{{ T('fraction.' + item) }}</option></select></label>
  </div>
  <div class="transform-choices">
    <label><input type="checkbox" :checked="params.plusOne" @change="set({ plusOne: $event.target.checked })"> {{ T('plusOne') }}</label>
    <label><input type="checkbox" :checked="params.absolute" @change="set({ absolute: $event.target.checked })"> {{ T('absolute') }}</label>
  </div>
  <p class="transform-note">{{ T('datesNote') }}</p>
</template>

<style scoped>
.date-side { min-width: 0; margin: 0; padding: 0; border: 0; }
.date-kinds, .date-fixed { display: flex; flex-wrap: wrap; gap: 4px 20px; margin-bottom: 6px; font-size: 15px; }
.date-kinds label { display: flex; align-items: center; gap: 8px; min-height: 34px; cursor: pointer; }
.date-fixed { gap: 8px; }
</style>
