<script setup>
// The first rows of a table, as it is or as it will be.
import { computed } from 'vue';
import { reshapeText } from '../../i18n/data-reshape.js';

const props = defineProps({
  locale: { type: String, required: true }, title: { type: String, required: true }, variables: { type: Array, required: true }, rows: { type: Array, required: true },
  shown: { type: Number, default: 6 }, size: { type: Boolean, default: true },
});
const T = computed(() => reshapeText(props.locale));
const digits = computed(() => new Intl.NumberFormat(props.locale, { maximumSignificantDigits: 6, useGrouping: false }));
const show = (value) => (value === null || value === undefined || value === '' ? '—' : typeof value === 'number' && !Number.isInteger(value) ? digits.value.format(value) : value);
</script>

<template>
  <section class="table-preview">
    <h4>{{ title }} <span v-if="size">{{ T('size', { rows: rows.length, columns: variables.length }) }}</span></h4>
    <div tabindex="0" role="region" :aria-label="title"><table>
      <thead><tr><th v-for="variable in variables.slice(0, 30)" :key="variable.id">{{ variable.name }}</th></tr></thead>
      <tbody><tr v-for="row in rows.slice(0, shown)" :key="row.__rowId"><td v-for="variable in variables.slice(0, 30)" :key="variable.id" :class="{ 'is-number': typeof row[variable.name] === 'number' }">{{ show(row[variable.name]) }}</td></tr></tbody>
    </table></div>
    <p v-if="rows.length > shown" class="transform-note">{{ T('more', { n: rows.length - shown }) }}</p>
  </section>
</template>

<style scoped>
.table-preview h4 { color: var(--theme-text-primary); font-size: 15px; }
.table-preview h4 span { margin-left: 8px; color: var(--theme-text-secondary); font-size: 14px; font-weight: 400; }
.table-preview > div { margin-top: 6px; overflow-x: auto; border: 1px solid var(--theme-border); border-radius: 8px; background: var(--theme-bg-primary); }
.table-preview > div:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { padding: 5px 10px; border-bottom: 1px solid var(--theme-border); text-align: left; white-space: nowrap; }
tbody tr:last-child td { border-bottom: 0; }
td.is-number { font-variant-numeric: tabular-nums; }
</style>
