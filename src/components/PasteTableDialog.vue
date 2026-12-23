<script setup>
// Pasting a table: of counts (the direct input; what was copied beside what will be taken in, with the headings and totals
// to settle) or of data (`mode="data"`: the text goes to the import dialog). Nothing leaves the browser.
import { computed, nextTick, ref, watch } from 'vue';
import { directText } from '../i18n/direct-entry.js';
import { MAX_SIZE, isFixedKind, isSquareKind } from '../services/count-table.js';
import { findTotals, guessReading, readPastedHtml, readPastedText, readTable } from '../services/pasted-table.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  mode: { type: String, default: 'counts' },
  // A table already pasted elsewhere (into a cell), to begin with.
  grid: { type: Array, default: null },
  kind: { type: String, default: 'cross' },
  locale: { type: String, required: true },
});
const emit = defineEmits(['take', 'text', 'close']);
const D = computed(() => directText(props.locale));
const element = ref(null);
const pasted = ref(null);
const text = ref('');
const notFound = ref(false);
const reading = ref(null);
const totals = ref({ dropRow: -1, dropColumn: -1 });
const transpose = ref(false);

function read(grid) {
  notFound.value = !grid.some((row) => row.length > 1) && grid.length < 2;
  if (notFound.value) return;
  pasted.value = grid;
  reading.value = guessReading(grid);
  totals.value = findTotals(grid, reading.value);
  transpose.value = false;
}
function setHeadings(patch) {
  const next = { headerRows: reading.value.headerRows, nameColumns: reading.value.nameColumns, ...patch };
  totals.value = findTotals(pasted.value, next);
  reading.value = { ...next, ...totals.value };
}
function onPaste(event) {
  const plain = event.clipboardData?.getData('text/plain') ?? '';
  const html = props.mode === 'data' ? null : readPastedHtml(event.clipboardData?.getData('text/html'));
  if (!plain && !html) return;
  event.preventDefault();
  if (html) read(html); else useText(plain);
}
function useText(value) {
  text.value = value;
  if (props.mode !== 'data') { read(readPastedText(value).grid); return; }
  notFound.value = !value.trim();
  if (!notFound.value) emit('text', value);
}
const again = () => { pasted.value = null; text.value = ''; void nextTick(() => element.value?.querySelector('textarea')?.focus()); };

const taken = computed(() => (pasted.value ? readTable(pasted.value, reading.value, { transpose: transpose.value }) : null));
// Why it cannot be taken in: cells that are not counts, or a shape the kind of table does not have.
const refusal = computed(() => {
  if (!taken.value) return '';
  const [rows, columns] = [taken.value.counts.length, taken.value.counts[0]?.length ?? 0];
  if (!rows || !columns) return D.value('noTable');
  if (rows > MAX_SIZE || columns > MAX_SIZE) return D.value('tooBig', { n: MAX_SIZE });
  if (isFixedKind(props.kind) && (rows !== 2 || columns !== 2)) return D.value('refuse.twoByTwo');
  if (isSquareKind(props.kind) && rows !== columns) return D.value('refuse.square');
  return '';
});
const badCells = computed(() => new Set((taken.value?.problems ?? []).map(({ row, column }) => `${row - 1}:${column - 1}`)));
const canTake = computed(() => Boolean(taken.value) && !refusal.value && !taken.value.problems.length);
const partOf = (i, j) => {
  if (badCells.value.has(`${i}:${j}`)) return 'bad';
  if (i < reading.value.headerRows || j < reading.value.nameColumns) return 'name';
  return i === reading.value.dropRow || j === reading.value.dropColumn ? 'left-out' : '';
};
const upTo = (count) => Array.from({ length: Math.min(4, count) }, (_, index) => index);

watch(() => props.open, async (open) => {
  if (!open) { if (element.value?.open) element.value.close(); return; }
  pasted.value = null; text.value = ''; notFound.value = false;
  if (props.grid) read(props.grid);
  await nextTick();
  if (!element.value?.open) element.value?.showModal();
  element.value?.querySelector(pasted.value ? '.paste-take' : 'textarea')?.focus();
});
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" class="paste-dialog m-auto w-[min(56rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="paste-dialog-title" @cancel.prevent="emit('close')">
      <div v-if="open" class="paste-dialog-body">
        <h2 id="paste-dialog-title">{{ D(mode === 'data' ? 'pasteDataTitle' : 'pasteTitle') }}</h2>
        <template v-if="!pasted">
          <p id="paste-dialog-hint">{{ D(mode === 'data' ? 'pasteDataHint' : 'pasteHint') }}</p>
          <textarea v-model="text" class="paste-area" spellcheck="false" aria-labelledby="paste-dialog-title" aria-describedby="paste-dialog-hint" @paste="onPaste"></textarea>
          <p v-if="notFound" class="paste-problem" role="alert">{{ D('noTable') }}</p>
        </template>
        <template v-else>
          <div class="paste-settings">
            <label>{{ D('headerRows') }} <select :value="reading.headerRows" @change="setHeadings({ headerRows: Number($event.target.value) })"><option v-for="n in upTo(pasted.length)" :key="n" :value="n">{{ n }}</option></select></label>
            <label>{{ D('nameColumns') }} <select :value="reading.nameColumns" @change="setHeadings({ nameColumns: Number($event.target.value) })"><option v-for="n in upTo(pasted[0].length)" :key="n" :value="n">{{ n }}</option></select></label>
            <label v-if="totals.dropRow >= 0"><input type="checkbox" :checked="reading.dropRow >= 0" @change="reading = { ...reading, dropRow: $event.target.checked ? totals.dropRow : -1 }"> {{ D('dropRow') }}</label>
            <label v-if="totals.dropColumn >= 0"><input type="checkbox" :checked="reading.dropColumn >= 0" @change="reading = { ...reading, dropColumn: $event.target.checked ? totals.dropColumn : -1 }"> {{ D('dropColumn') }}</label>
            <label><input v-model="transpose" type="checkbox"> {{ D('transpose') }}</label>
          </div>
          <div class="paste-tables" tabindex="0" role="group" :aria-label="D('pasteTitle')">
            <section><h3>{{ D('pasted') }}</h3>
              <table class="paste-source"><tbody><tr v-for="(row, i) in pasted" :key="i"><td v-for="(cell, j) in row" :key="j" :class="partOf(i, j)">{{ cell }}</td></tr></tbody></table>
            </section>
            <section><h3>{{ D('taken') }}</h3>
              <table class="paste-taken">
                <thead v-if="taken.columnNames.some(Boolean)"><tr><td v-if="taken.rowNames.some(Boolean)"></td><th v-for="(name, j) in taken.columnNames" :key="j" scope="col">{{ name }}</th></tr></thead>
                <tbody><tr v-for="(row, i) in taken.counts" :key="i"><th v-if="taken.rowNames.some(Boolean)" scope="row">{{ taken.rowNames[i] }}</th><td v-for="(count, j) in row" :key="j">{{ count === null ? '?' : count === '' ? 0 : count }}</td></tr></tbody>
              </table>
            </section>
          </div>
          <div v-if="refusal || taken.problems.length" class="paste-problem" role="alert">
            <p v-if="refusal">{{ refusal }}</p>
            <template v-else><p>{{ D('cannotTake') }}</p>
              <ul><li v-for="item in taken.problems.slice(0, 4)" :key="item.row + ':' + item.column">“{{ item.text }}” — {{ D('bad.' + item.problem) }}</li><li v-if="taken.problems.length > 4">…</li></ul></template>
          </div>
        </template>
        <div class="paste-actions">
          <button v-if="pasted" type="button" class="ui-button ui-button--text" @click="again">{{ D('again') }}</button>
          <button type="button" class="ui-button ui-button--secondary" @click="emit('close')">{{ D('cancel') }}</button>
          <button v-if="pasted" type="button" class="ui-button ui-button--primary paste-take" :disabled="!canTake" @click="emit('take', taken)">{{ D('take') }}</button>
          <button v-else type="button" class="ui-button ui-button--primary paste-read" :disabled="!text.trim()" @click="useText(text)">{{ D('take') }}</button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.paste-dialog-body { display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; height: min(40rem, 85vh); padding: 24px; }
.paste-dialog-body h2 { margin: 0; font-size: 20px; }
.paste-dialog-body h3 { margin: 0 0 6px; font-size: 14px; }
.paste-dialog-body p { margin: 0; line-height: 1.7; }
.paste-area { flex: 1 1 auto; min-height: 0; resize: none; font-family: ui-monospace, Consolas, monospace; font-size: 14px; }
.paste-settings { display: flex; flex-wrap: wrap; gap: 8px 20px; font-size: 14px; }
.paste-settings label { display: inline-flex; align-items: center; gap: 6px; }
.paste-settings select { box-sizing: border-box; min-height: 44px; padding: 8px 12px; border: 1px solid var(--theme-input-border); border-radius: 8px; background: var(--theme-input-bg); color: var(--theme-text-primary); font: inherit; min-width: 64px; }
.paste-settings select:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: 2px; }
.paste-tables { flex: 1 1 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); align-content: start; gap: 16px 24px; min-height: 0; overflow: auto; }
.paste-tables section { min-width: 0; }
.paste-tables table { border-collapse: collapse; font-size: 14px; font-variant-numeric: tabular-nums; }
.paste-tables th, .paste-tables td { padding: 4px 10px; border: 1px solid var(--theme-border); text-align: right; }
.paste-tables th, .paste-source .name { background: var(--theme-bg-tertiary); font-weight: 700; text-align: left; }
.paste-source .left-out { color: var(--theme-text-secondary); text-decoration: line-through; }
.paste-source .bad { outline: 2px solid var(--theme-error); outline-offset: -2px; color: var(--theme-error); }
.paste-problem { padding: 8px 12px; border-left: 4px solid var(--theme-error); color: var(--theme-error); font-size: 14px; }
.paste-problem ul { margin: 4px 0 0; padding-left: 20px; }
.paste-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
</style>
