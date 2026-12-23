<script setup>
// Settings of "Replace values": the values of the column with their counts beside the new ones. Several values are joined at
// once; spellings that are probably the same are offered; the rest stays, becomes missing or takes one value.
import { computed, ref, watch } from 'vue';
import { transformText } from '../../i18n/data-transform.js';
import { similarValues } from '../../services/transforms/operations.js';

// { map: { [value]: new text, or null for missing }, others: 'keep' | 'missing' | 'value', otherValue }
const params = defineModel({ type: Object, required: true });
const props = defineProps({
  locale: { type: String, required: true },
  counts: { type: Array, required: true }, // [{ value (text), count }], in the order to show
});
const LISTED = 200;
const T = computed(() => transformText(props.locale));
const chosen = ref(new Set());
const joined = ref('');
watch(() => props.counts, () => { chosen.value = new Set(); joined.value = ''; });
const listed = computed(() => (props.counts.length <= LISTED ? props.counts : props.counts.slice().sort((a, b) => b.count - a.count).slice(0, LISTED)));
const total = computed(() => props.counts.reduce((sum, { count }) => sum + count, 0));
const percent = (count) => new Intl.NumberFormat(props.locale, { style: 'percent', maximumFractionDigits: 1 }).format(count / (total.value || 1));
const set = (patch) => { params.value = { ...params.value, ...patch }; };
const isSet = (value) => Object.hasOwn(params.value.map, value);
const unchanged = (value) => (params.value.others === 'keep' ? value : params.value.others === 'missing' ? T.value('missing') : params.value.otherValue);
function assign(values, text) {
  const map = { ...params.value.map };
  for (const value of values) map[value] = text;
  set({ map });
}
function type(value, text) {
  if (text !== '') { assign([value], text); return; }
  const { [value]: _gone, ...map } = params.value.map;
  set({ map });
}
function toggle(value) {
  const next = new Set(chosen.value);
  if (!next.delete(value)) next.add(value);
  chosen.value = next;
  if (next.size && !joined.value) joined.value = value;
}
function finish(text) {
  assign(chosen.value, text);
  chosen.value = new Set();
  joined.value = '';
}
const similar = computed(() => similarValues(props.counts).filter((group) => new Set(group.map((value) => (isSet(value) ? params.value.map[value] : value))).size > 1));
</script>

<template>
  <p class="transform-note">{{ T('joinHint') }}</p>
  <div v-for="group in similar.slice(0, 5)" :key="group[0]" class="recode-similar">
    <span>{{ T('similar') }} <q v-for="value in group" :key="value">{{ value }}</q></span>
    <button type="button" class="ui-button ui-button--secondary" @click="assign(group, group[0].trim())">{{ T('joinSimilar') }}</button>
  </div>
  <p v-if="counts.length > listed.length" class="transform-note">{{ T('tooMany', { n: listed.length, total: counts.length }) }}</p>
  <div class="recode-table-box">
    <table class="recode-table">
      <thead><tr><td></td><th scope="col">{{ T('valueNow') }}</th><th scope="col">{{ T('count') }}</th><th scope="col">{{ T('percent') }}</th><th scope="col">{{ T('valueNew') }}</th></tr></thead>
      <tbody>
        <tr v-for="{ value, count } in listed" :key="value" :class="{ 'is-changed': isSet(value) }" :data-value="value">
          <td><input type="checkbox" :checked="chosen.has(value)" :aria-label="T('selectValue', { value })" @change="toggle(value)"></td>
          <th scope="row">{{ value }}</th><td>{{ count }}</td><td>{{ percent(count) }}</td>
          <td><input class="transform-input" type="text" :value="params.map[value] ?? ''" :placeholder="isSet(value) ? T('missing') : unchanged(value)" :aria-label="T('newValueOf', { value })" @input="type(value, $event.target.value)"></td>
        </tr>
      </tbody>
    </table>
  </div>
  <div class="recode-actions" role="group" :aria-label="T('join')">
    <label>{{ T('joinAs') }} <input v-model="joined" class="transform-input" type="text" :disabled="!chosen.size" @keydown.enter.prevent="joined && finish(joined)"></label>
    <button type="button" class="ui-button ui-button--secondary recode-join" :disabled="!chosen.size || !joined" @click="finish(joined)">{{ T('join') }}</button>
    <button type="button" class="ui-button ui-button--secondary recode-missing" :disabled="!chosen.size" @click="finish(null)">{{ T('makeMissing') }}</button>
    <button v-if="Object.keys(params.map).length" type="button" class="ui-button ui-button--text" @click="set({ map: {} })">{{ T('reset') }}</button>
  </div>
  <div class="transform-pair">
    <label class="transform-field">{{ T('others') }}
      <select id="transform-others" class="transform-input" :value="params.others" @change="set({ others: $event.target.value })"><option v-for="kind in ['keep', 'missing', 'value']" :key="kind" :value="kind">{{ T('others.' + kind) }}</option></select></label>
    <label v-if="params.others === 'value'" class="transform-field">{{ T('valueNew') }}
      <input id="transform-other-value" class="transform-input" type="text" :value="params.otherValue" @input="set({ otherValue: $event.target.value })"></label>
  </div>
</template>

<style scoped>
.recode-table-box { max-height: 20rem; overflow: auto; border: 1px solid var(--theme-border); border-radius: 8px; }
.recode-table { width: 100%; border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums; }
.recode-table thead th, .recode-table thead td { position: sticky; z-index: 1; top: 0; background: var(--theme-bg-secondary); }
.recode-table th, .recode-table td { padding: 4px 8px; border-bottom: 1px solid var(--theme-border); text-align: left; overflow-wrap: anywhere; }
.recode-table th:nth-child(3), .recode-table td:nth-child(3), .recode-table th:nth-child(4), .recode-table td:nth-child(4) { text-align: right; white-space: nowrap; }
.recode-table .transform-input { width: 100%; min-width: 7rem; }
.recode-table .is-changed { background: color-mix(in srgb, var(--theme-brand-primary) 10%, var(--theme-bg-primary)); }
.recode-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; }
.recode-similar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; border-left: 4px solid var(--theme-brand-primary); background: var(--theme-bg-secondary); font-size: 14px; }
.recode-similar q + q { margin-left: 6px; }
</style>
