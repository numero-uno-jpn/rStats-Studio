<script setup>
// Choosing among very many columns in a dialog of its own, laid out as in rStats-Sheets (ChooseColumns.vue): a search by
// name, all that were found at once, only the chosen ones. Nothing changes in the settings before the choice is made.
import { computed, onMounted, ref, shallowRef, useId, watch } from 'vue';
import ColumnRow from './ColumnRow.vue';
import { columnPickerLabel } from '../i18n/column-picker.js';
import { useColumnPages } from '../composables/useColumnPages.js';

const props = defineProps({
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  multiple: { type: Boolean, default: false },
  variables: { type: Array, required: true },
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  chosen: { type: Array, default: () => [] }, // variable IDs
  others: { type: Array, default: () => [] }, // [{ value, label }]: choices of a single one that are not a column
  problemOf: { type: Function, default: () => '' }, // (how many are chosen) → what is wrong with that
});
const emit = defineEmits(['close', 'apply']);
const L = computed(() => columnPickerLabel(props.locale));
const number = (value) => new Intl.NumberFormat(props.locale).format(value);
const uid = useId();
const frame = ref(null);
const list = ref(null);
const picked = shallowRef(new Set(props.chosen));
const onlyChosen = ref(false);
const { words, found, shown, next, more, restart } = useColumnPages(() => (onlyChosen.value ? props.variables.filter(({ id }) => picked.value.has(id)) : props.variables));
watch([words, onlyChosen], () => { restart(); if (list.value) list.value.scrollTop = 0; });

const addable = computed(() => found.value.filter(({ id }) => !picked.value.has(id)));
const removable = computed(() => found.value.filter(({ id }) => picked.value.has(id)));
const addAll = () => { picked.value = new Set([...picked.value, ...addable.value.map(({ id }) => id)]); };
function removeAll() {
  const gone = new Set(removable.value.map(({ id }) => id));
  picked.value = new Set([...picked.value].filter((id) => !gone.has(id)));
}
function toggle(id) {
  const now = new Set(picked.value);
  if (!now.delete(id)) now.add(id);
  picked.value = now;
}
function finish(ids) {
  emit('apply', ids);
  frame.value?.close();
}
onMounted(() => frame.value.showModal());
</script>

<template>
  <Teleport to="body">
    <dialog ref="frame" class="columns-dialog" :aria-labelledby="uid + '-title'" @close="emit('close')" @click.stop>
      <header>
        <div><h2 :id="uid + '-title'">{{ title }}</h2><p v-if="hint">{{ hint }}</p></div>
        <button type="button" class="ui-button ui-button--secondary" @click="frame.close()">{{ L('close') }}</button>
      </header>
      <div class="columns-dialog-tools">
        <input v-model="words" type="search" class="ui-input" autofocus autocomplete="off" :aria-label="L('filter')" :placeholder="L('filter')">
        <template v-if="multiple">
          <button type="button" class="ui-button ui-button--secondary" :disabled="!addable.length" @click="addAll">{{ L(words.trim() ? 'allFound' : 'all') }}</button>
          <button type="button" class="ui-button ui-button--secondary" :disabled="!removable.length" @click="removeAll">{{ L(words.trim() ? 'noneFound' : 'none') }}</button>
          <label><input v-model="onlyChosen" type="checkbox"> {{ L('onlyChosen') }}</label>
        </template>
        <span role="status">{{ L('found', { found: number(found.length), total: number(onlyChosen ? picked.size : variables.length) }) }}</span>
      </div>
      <div ref="list" class="columns-dialog-list">
        <template v-if="!multiple && !words.trim()"><button v-for="choice in others" :key="choice.value" type="button" class="columns-dialog-other" :aria-pressed="chosen.length ? chosen[0] === choice.value : !choice.value" @click="finish([choice.value])">{{ choice.label }}</button></template>
        <ColumnRow v-for="variable in shown" :key="variable.id" class="columns-dialog-column" :class="{ 'is-chosen': picked.has(variable.id) }" :variable="variable" :dataset="dataset" :locale="locale"
          :tag="multiple ? 'label' : 'button'" :pressed="picked.has(variable.id)" @choose="finish([variable.id])">
          <template v-if="multiple" #default="{ describedBy }"><input type="checkbox" :value="variable.id" :checked="picked.has(variable.id)" :aria-describedby="describedBy" @change="toggle(variable.id)"></template>
        </ColumnRow>
        <p v-if="!found.length">{{ L('noMatch') }}</p>
        <button v-if="next > 0" type="button" class="ui-button ui-button--secondary columns-dialog-more" @click="more">{{ L('more', { n: number(next) }) }}</button>
      </div>
      <footer v-if="multiple">
        <span v-if="problemOf(picked.size)" class="columns-dialog-problem">{{ problemOf(picked.size) }}</span>
        <span role="status">{{ L('selected', { n: number(picked.size) }) }}</span>
        <button type="button" class="ui-button ui-button--primary" @click="finish([...picked])">{{ L('use') }}</button>
      </footer>
    </dialog>
  </Teleport>
</template>

<style scoped>
.columns-dialog { box-sizing: border-box; width: min(60rem, calc(100vw - 24px)); height: min(46rem, calc(100dvh - 24px)); max-width: none; max-height: none; margin: auto; padding: 0; overflow: hidden; border: 1px solid var(--theme-border); border-radius: 12px; background: var(--theme-bg-primary); color: var(--theme-text-primary); font-size: 14px; line-height: 1.6; }
.columns-dialog[open] { display: flex; flex-direction: column; }
.columns-dialog::backdrop { background: rgb(0 0 0 / 45%); }
.columns-dialog p { margin: 0; color: var(--theme-text-secondary); }
.columns-dialog header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 16px 20px 12px; border-bottom: 1px solid var(--theme-border); }
.columns-dialog h2 { margin: 0; font-size: 18px; line-height: 1.4; }
.columns-dialog .ui-button { flex: none; }
.columns-dialog-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 12px 20px; border-bottom: 1px solid var(--theme-border); font-variant-numeric: tabular-nums; }
.columns-dialog-tools .ui-input { flex: 1 1 14rem; min-width: 0; }
.columns-dialog-tools label { display: flex; align-items: center; gap: 6px; }
.columns-dialog-list { display: grid; flex: 1; grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr)); align-content: start; gap: 6px 10px; min-height: 0; padding: 12px 20px; overflow: auto; }
.columns-dialog-column, .columns-dialog-other { border: 1px solid var(--theme-border); border-radius: 6px; }
.columns-dialog-other { min-height: 44px; padding: 4px 10px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.columns-dialog-other:hover { background: var(--theme-btn-secondary-hover); }
.columns-dialog-column.is-chosen, .columns-dialog-other[aria-pressed="true"] { border-color: var(--theme-brand-primary); background: color-mix(in srgb, var(--theme-brand-primary) 8%, var(--theme-bg-primary)); }
.columns-dialog input[type="checkbox"] { flex: none; width: 20px; height: 20px; margin: 0; accent-color: var(--theme-brand-primary); }
.columns-dialog :is(input, button):focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.columns-dialog-list > p, .columns-dialog-more { grid-column: 1 / -1; justify-self: center; }
.columns-dialog footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px 14px; padding: 12px 20px; border-top: 1px solid var(--theme-border); }
.columns-dialog-problem { margin-right: auto; }
@media (max-width: 640px) { .columns-dialog :is(header, .columns-dialog-tools, .columns-dialog-list, footer) { padding: 10px 12px; } }
</style>
