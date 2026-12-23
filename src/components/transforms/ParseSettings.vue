<script setup>
// Settings of "Numbers in text": the decimal sign, and how each value that is more than a number is read.
import { computed } from 'vue';
import { transformText } from '../../i18n/data-transform.js';
import { isPlainNumber, readNumber } from '../../services/transforms/number-text.js';

const params = defineModel({ type: Object, required: true }); // { decimal }, null: not chosen
const props = defineProps({
  locale: { type: String, required: true },
  values: { type: Array, required: true },
  decimal: { type: String, required: true }, // in use
});
const LISTED = 20;
const T = computed(() => transformText(props.locale));
const texts = computed(() => [...new Set(props.values.filter((value) => value !== null && value !== undefined && value !== '' && (props.decimal === ',' || !isPlainNumber(value))).map(String))]);
// What cannot be read comes first: that is what has to be looked at.
const readings = computed(() => {
  const all = texts.value.map((text) => ({ text, number: readNumber(text, props.decimal) }));
  return [...all.filter(({ number }) => number === null), ...all.filter(({ number }) => number !== null)];
});
</script>

<template>
  <label class="transform-field">{{ T('decimal') }}
    <select id="transform-decimal" class="transform-input" :value="decimal" @change="params = { ...params, decimal: $event.target.value }"><option value=".">{{ T('decimal.point') }}</option><option value=",">{{ T('decimal.comma') }}</option></select></label>
  <p class="transform-note">{{ T('parseNote') }}</p>
  <div v-if="readings.length" class="parse-box">
    <table class="parse-table">
      <thead><tr><th scope="col">{{ T('valueNow') }}</th><th scope="col">{{ T('readAs') }}</th></tr></thead>
      <tbody>
        <tr v-for="{ text, number } in readings.slice(0, LISTED)" :key="text"><th scope="row">{{ text }}</th><td :class="{ 'is-missing': number === null }">{{ number ?? T('missing') }}</td></tr>
        <tr v-if="readings.length > LISTED"><td colspan="2">… +{{ readings.length - LISTED }}</td></tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.parse-box { max-height: 20rem; overflow: auto; border: 1px solid var(--theme-border); border-radius: 8px; }
.parse-table { width: 100%; border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums; }
.parse-table thead th { position: sticky; top: 0; background: var(--theme-bg-secondary); }
.parse-table th, .parse-table td { padding: 6px 10px; border-bottom: 1px solid var(--theme-border); text-align: left; overflow-wrap: anywhere; }
.parse-table tbody th { font-weight: 400; }
.parse-table .is-missing { color: var(--theme-error); }
</style>
