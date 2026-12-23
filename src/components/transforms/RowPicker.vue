<script setup>
// Rows chosen by hand: the table with a checkbox for each row, and a search that narrows it (services/transforms/reshape.js).
import { computed, ref } from 'vue';
import { reshapeText } from '../../i18n/data-reshape.js';

const picked = defineModel({ type: Array, required: true }); // __rowId
const props = defineProps({ locale: { type: String, required: true }, dataset: { type: Object, required: true } });
const SHOWN = 200;
const T = computed(() => reshapeText(props.locale));
const search = ref('');
const all = computed(() => props.dataset.rows.map((row, index) => ({ row, number: index + 1 })));
const matches = computed(() => {
  const text = search.value.trim().toLowerCase();
  return text ? all.value.filter(({ row }) => props.dataset.variables.some(({ name }) => String(row[name] ?? '').toLowerCase().includes(text))) : all.value;
});
const chosen = computed(() => new Set(picked.value));
const allChosen = computed(() => matches.value.length > 0 && matches.value.every(({ row }) => chosen.value.has(row.__rowId)));
function choose(rows, on) {
  const next = new Set(picked.value);
  for (const { row } of rows) { if (on) next.add(row.__rowId); else next.delete(row.__rowId); }
  picked.value = [...next];
}
</script>

<template>
  <div class="transform-field">
    <label for="reshape-search">{{ T('searchRows') }}</label>
    <input id="reshape-search" v-model="search" class="transform-input" type="search" autocomplete="off">
  </div>
  <div class="row-picker" tabindex="0" role="region" :aria-label="T('rows.pick')">
    <table>
      <thead><tr>
        <th><input type="checkbox" :checked="allChosen" :disabled="!matches.length" :aria-label="T('allMatches', { n: matches.length })" @change="choose(matches, $event.target.checked)"></th>
        <th v-for="variable in dataset.variables" :key="variable.id">{{ variable.name }}</th></tr></thead>
      <tbody><tr v-for="item in matches.slice(0, SHOWN)" :key="item.row.__rowId" :class="{ 'is-picked': chosen.has(item.row.__rowId) }">
        <th scope="row"><label><input type="checkbox" :checked="chosen.has(item.row.__rowId)" @change="choose([item], $event.target.checked)"> {{ item.number }}</label></th>
        <td v-for="variable in dataset.variables" :key="variable.id">{{ item.row[variable.name] ?? '' }}</td></tr></tbody>
    </table>
  </div>
  <p v-if="matches.length > SHOWN" class="transform-note">{{ T('firstRows', { n: SHOWN, total: matches.length }) }}</p>
</template>

<style scoped>
.row-picker { max-height: 20rem; overflow: auto; border: 1px solid var(--theme-input-border); border-radius: 8px; }
.row-picker:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
table { border-collapse: separate; border-spacing: 0; font-size: 14px; }
th, td { padding: 6px 10px; border-bottom: 1px solid var(--theme-border); text-align: left; white-space: nowrap; }
thead th { position: sticky; z-index: 1; top: 0; background: var(--theme-bg-secondary); }
th label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
input[type="checkbox"] { width: 18px; height: 18px; margin: 0; accent-color: var(--theme-brand-primary); }
.is-picked > * { background: var(--theme-btn-secondary-hover); text-decoration: line-through; }
.is-picked > th { text-decoration: none; }
</style>
