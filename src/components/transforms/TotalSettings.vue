<script setup>
// Settings of "Sum or mean of columns": the statistic, the items to turn around and how many answers a row needs.
import { computed } from 'vue';
import { transformText } from '../../i18n/data-transform.js';

const params = defineModel({ type: Object, required: true }); // { stat, reversed, low, high, need }, null: not chosen
const props = defineProps({
  locale: { type: String, required: true },
  columns: { type: Array, required: true }, // the chosen variables
  low: { type: Number, default: null }, // in use
  high: { type: Number, default: null },
  need: { type: Number, required: true },
  outside: { type: Number, default: 0 }, // values of reversed items beyond the range
});
const T = computed(() => transformText(props.locale));
const set = (patch) => { params.value = { ...params.value, ...patch }; };
const reversed = computed(() => props.columns.filter(({ id }) => params.value.reversed.includes(id)));
const toggle = (id) => set({ reversed: params.value.reversed.includes(id) ? params.value.reversed.filter((item) => item !== id) : [...params.value.reversed, id] });
// 1 → 5, 2 → 4, …: what a reversed answer counts as.
const example = computed(() => {
  const { low, high } = props;
  if (!Number.isInteger(low) || !Number.isInteger(high) || high <= low || high - low > 10) return '';
  return Array.from({ length: high - low + 1 }, (_, i) => `${low + i} → ${high - i}`).join(', ');
});
const startsOpen = params.value.reversed.length > 0; // afterwards it is the user's to open and close
const number = (text) => (text.trim() === '' || !Number.isFinite(Number(text)) ? null : Number(text));
</script>

<template>
  <fieldset class="transform-choices">
    <legend>{{ T('stat') }}</legend>
    <label v-for="stat in ['sum', 'mean']" :key="stat"><input type="radio" name="transform-stat" :value="stat" :checked="params.stat === stat" @change="set({ stat })"> {{ T('stat.' + stat) }}</label>
  </fieldset>
  <div v-if="columns.length > 1" class="transform-field">
    <label for="transform-need">{{ T('need') }}</label>
    <select id="transform-need" class="transform-input" :value="need" aria-describedby="transform-need-note" @change="set({ need: Number($event.target.value) === columns.length ? null : Number($event.target.value) })">
      <option v-for="n in columns.length" :key="n" :value="n">{{ n === columns.length ? T('needAll', { n }) : n }}</option></select>
    <p id="transform-need-note" class="transform-note">{{ need < columns.length && params.stat === 'sum' ? T('needSum') : T('needNote') }}</p>
  </div>
  <details v-if="columns.length" class="total-reversed" :open="startsOpen">
    <summary>{{ T('reversed') }}</summary>
    <p class="transform-note">{{ T('reversedAbout') }}</p>
    <div class="transform-choices" role="group" :aria-label="T('reversed')"><label v-for="{ id, name } in columns" :key="id"><input type="checkbox" :checked="params.reversed.includes(id)" @change="toggle(id)"> {{ name }}</label></div>
  <div v-if="reversed.length" class="transform-field">
    <div class="transform-pair">
      <label>{{ T('low') }} <input id="transform-low" class="transform-input is-number" type="number" step="any" :value="low" @change="set({ low: number($event.target.value) })"></label>
      <label>{{ T('high') }} <input id="transform-high" class="transform-input is-number" type="number" step="any" :value="high" @change="set({ high: number($event.target.value) })"></label>
    </div>
    <p v-if="example" class="total-example">{{ T('reversedAs') }} <strong>{{ example }}</strong></p>
    <p class="transform-note">{{ T('reversedNote') }}</p>
    <p v-if="outside" class="transform-problem" role="status">{{ T('outside', { n: outside }) }}</p>
  </div>
  </details>
</template>

<style scoped>
.total-reversed > summary { font-size: 14px; font-weight: 700; cursor: pointer; }
.total-reversed > * + * { margin-top: 8px; }
.total-reversed label { overflow-wrap: anywhere; }
.total-example { margin: 0; font-size: 14px; font-weight: 400; }
</style>
