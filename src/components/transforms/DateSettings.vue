<script setup>
// Settings of "Dates and times", after the dialog of Reactive stat: date/time (1), a column; date/time (2), a column or a
// constant; then the unit and which one is subtracted from which. Each column says how many of its values were read.
import { computed } from 'vue';
import AnalysisVariablePicker from '../AnalysisVariablePicker.vue';
import { dateMethodText, transformText } from '../../i18n/data-transform.js';
import { DATE_FORMATS, DATE_METHODS, DATE_UNITS } from '../../services/transforms/dates.js';

// { first, second: { id, format }, source: 'column' | 'constant', date, time, unit, method, whole }
const params = defineModel({ type: Object, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  dataset: { type: Object, required: true },
  variables: { type: Array, required: true }, // the columns of dates
  readings: { type: Object, required: true }, // { first, second }: { read, total, example, ambiguous }, or null without a column
  names: { type: Array, required: true }, // what (1) and (2) are, for the calculation
  problem: { type: String, default: '' }, // of the constant
});
const T = computed(() => transformText(props.locale));
const set = (patch) => { params.value = { ...params.value, ...patch }; };
const setColumn = (which, patch) => set({ [which]: { ...params.value[which], ...patch } });
const percent = ({ read, total }) => new Intl.NumberFormat(props.locale, { style: 'percent' }).format(read / (total || 1));
</script>

<template>
  <fieldset v-for="(which, index) in ['first', 'second']" :key="which" class="date-box" :data-date="index + 1">
    <legend>{{ T('dateTime', { n: index + 1 }) }}</legend>
    <div v-if="which === 'second'" class="date-row">
      <label v-for="source in ['column', 'constant']" :key="source"><input type="radio" name="transform-date-source" :value="source" :checked="params.source === source" @change="set({ source })"> {{ T('dateSource.' + source) }}</label>
    </div>
    <template v-if="which === 'first' || params.source === 'column'">
      <AnalysisVariablePicker :id="'transform-date-' + (index + 1)" :model-value="params[which].id" :variables="variables" :dataset="dataset" :locale="locale" :preview="false" @update:model-value="setColumn(which, { id: $event, format: 'auto' })" />
      <label class="transform-field">{{ T('dateFormat') }}
        <select :id="'transform-format-' + (index + 1)" class="transform-input" :value="params[which].format" @change="setColumn(which, { format: $event.target.value })"><option v-for="format in DATE_FORMATS" :key="format" :value="format">{{ T('format.' + format) }}</option></select></label>
      <template v-if="readings[which]">
        <p class="date-read" :class="{ 'is-short': readings[which].read < readings[which].total }">{{ T('dateRead') }} <strong>{{ readings[which].read }} / {{ readings[which].total }} ({{ percent(readings[which]) }})</strong><span v-if="readings[which].example">{{ readings[which].example }}</span></p>
        <p v-if="readings[which].ambiguous" class="transform-problem" role="status">{{ T('dateAmbiguous') }}</p>
      </template>
    </template>
    <template v-else>
      <p class="transform-note">{{ T('constantNote') }}</p>
      <div class="date-row">
        <label>{{ T('constantDate') }} <input id="transform-constant-date" class="transform-input" type="date" :value="params.date" @input="set({ date: $event.target.value })"></label>
        <label>{{ T('constantTime') }} <input id="transform-constant-time" class="transform-input" type="time" :value="params.time" @input="set({ time: $event.target.value })"></label>
      </div>
      <p v-if="problem" class="transform-problem" role="status">{{ problem }}</p>
    </template>
  </fieldset>
  <fieldset class="date-box">
    <legend>{{ T('calculation') }}</legend>
    <label class="transform-field">{{ T('dateMethod') }}
      <select id="transform-method" class="transform-input" :value="params.method" @change="set({ method: $event.target.value })"><option v-for="method in DATE_METHODS" :key="method" :value="method">{{ dateMethodText(locale, method, ...names) }}</option></select></label>
    <p v-if="params.method.endsWith('+1')" class="transform-note">{{ T('plusOneNote') }}</p>
    <label class="transform-field">{{ T('unit') }}
      <select id="transform-unit" class="transform-input" :value="params.unit" @change="set({ unit: $event.target.value })"><option v-for="unit in DATE_UNITS" :key="unit" :value="unit">{{ T('unit.' + unit) }}</option></select></label>
    <label class="date-check"><input id="transform-decimals" type="checkbox" :checked="!params.whole" @change="set({ whole: !$event.target.checked })"> {{ T('decimals') }}</label>
    <p class="transform-note">{{ T('decimalsNote') }}</p>
  </fieldset>
</template>

<style scoped>
.date-box { display: flex; flex-direction: column; gap: 10px; min-width: 0; margin: 0; padding: 10px 14px 14px; border: 1px solid var(--theme-border); border-radius: 8px; }
.date-box > legend { margin: 0; padding: 0 6px; font-size: 15px; font-weight: 700; }
.date-row { display: flex; flex-wrap: wrap; gap: 6px 20px; font-size: 15px; }
.date-row label, .date-check { display: flex; align-items: center; gap: 8px; min-height: 34px; font-size: 15px; cursor: pointer; }
.date-read { margin: 0; font-size: 14px; }
.date-read strong { font-variant-numeric: tabular-nums; }
.date-read.is-short strong { color: var(--theme-error); }
.date-read span { margin-left: 12px; color: var(--theme-text-secondary); overflow-wrap: anywhere; }
</style>
