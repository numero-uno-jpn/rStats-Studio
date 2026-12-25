<script setup>
// The left pane's "Direct input": the kind of table, the table itself and what can be done with it. The state is that of
// composables/useDirectEntry.js; the result and the choice of the test are in the centre.
import { computed, ref, toRaw } from 'vue';
import CountTable from './CountTable.vue';
import PasteSummaryDialog from './PasteSummaryDialog.vue';
import PasteTableDialog from './PasteTableDialog.vue';
import { directText } from '../i18n/direct-entry.js';
import { TABLE_KINDS, fromPasted, isSummaryKind } from '../services/count-table.js';
import { fromSummary } from '../services/summary-table.js';

const props = defineProps({
  entry: { type: Object, required: true },
  locale: { type: String, required: true },
});
const D = computed(() => directText(props.locale));
const { axes, clear, kind, names, setKind, setTable, size, table } = props.entry;
const isSummary = computed(() => isSummaryKind(kind.value));
const pasteOpen = ref(false);
const pastedGrid = ref(null);
function chooseKind(event) {
  // A kind the table does not fit is refused: the list shows the old one again.
  if (!setKind(event.target.value)) event.target.value = kind.value;
}
function openPaste(grid = null) {
  pastedGrid.value = grid;
  pasteOpen.value = true;
}
/** The table read in the dialog replaces the one that was there. */
function take(read) {
  setTable(isSummary.value ? fromSummary(kind.value, read) : fromPasted({ kind: kind.value, groups: toRaw(table.value).groups }, read));
  pasteOpen.value = false;
}
const isEmpty = computed(() => !table.value.cells.some((row) => row.some((value) => value !== '')));
</script>

<template>
  <div class="direct-entry">
    <p class="direct-entry-intro">{{ D(isSummary ? `intro.${kind}` : 'intro') }}</p>
    <label class="direct-entry-kind" for="direct-kind">{{ D('kind') }}
      <select id="direct-kind" :value="kind" @change="chooseKind"><option v-for="item in TABLE_KINDS" :key="item" :value="item">{{ D('kind.' + item) }}</option></select>
    </label>
    <p class="direct-entry-note">{{ D('kind.' + kind + '.note') }}</p>
    <fieldset v-if="kind === 'cross'" class="direct-entry-groups">
      <legend>{{ D('groups') }}</legend>
      <label v-for="side in ['rows', 'columns']" :key="side"><input type="radio" name="direct-groups" :value="side" :checked="table.groups === side" @change="setTable({ ...toRaw(table), groups: side })"> {{ D('groups.' + side) }}</label>
    </fieldset>
    <CountTable :table="table" :names="names" :axes="axes" :locale="locale" @update="setTable" @paste-grid="openPaste" />
    <div class="direct-entry-foot">
      <span class="direct-entry-size" role="status">{{ isSummary ? D('sizeGroups', { groups: table.cells.length, n: size.n.toLocaleString(locale) }) : D('size', { rows: size.rows, columns: size.columns, n: size.n.toLocaleString(locale) }) }}</span>
      <button type="button" class="ui-button ui-button--text direct-entry-clear" :disabled="isEmpty" @click="clear">{{ D('clear') }}</button>
    </div>
    <p class="direct-entry-note">{{ D(isSummary ? `foot.${kind}` : 'zeros') }}</p>
    <button type="button" class="ui-button ui-button--secondary direct-entry-paste" @click="openPaste()">{{ D('paste') }}</button>
    <PasteSummaryDialog v-if="isSummary" :kind="kind" :open="pasteOpen" :grid="pastedGrid" :locale="locale" @take="take" @close="pasteOpen = false" />
    <PasteTableDialog v-else :open="pasteOpen" :grid="pastedGrid" :kind="kind" :locale="locale" @take="take" @close="pasteOpen = false" />
  </div>
</template>

<style scoped>
.direct-entry { display: grid; justify-items: start; gap: 12px; min-width: 0; padding: 12px 4px 24px; }
.direct-entry > * { max-width: 100%; }
.direct-entry p { margin: 0; }
.direct-entry-intro { color: var(--theme-text-primary); font-size: 14px; line-height: 1.7; }
.direct-entry-note { color: var(--theme-text-secondary); font-size: 13px; line-height: 1.6; }
.direct-entry-kind { display: grid; gap: 4px; width: 100%; font-size: 14px; font-weight: 700; }
.direct-entry-kind select { box-sizing: border-box; min-height: 44px; padding: 8px 12px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font: inherit; width: 100%; max-width: 26rem; font-weight: 400; }
.direct-entry-kind select:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.direct-entry-groups { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; border: 0; font-size: 14px; }
.direct-entry-groups legend { float: left; margin-right: 8px; padding: 0; font-weight: 700; }
.direct-entry-groups label { display: inline-flex; align-items: center; gap: 6px; }
.direct-entry-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 14px; font-variant-numeric: tabular-nums; }
</style>
