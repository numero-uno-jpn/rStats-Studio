<script setup>
// Pasting means, SDs and sizes, or events and totals, from a paper: what was copied beside what will be taken in, with what each number is.
// Nothing leaves the browser.
import { computed, nextTick, ref, watch } from 'vue';
import { directText } from '../i18n/direct-entry.js';
import { MAX_SIZE, SUMMARY_COLUMNS } from '../services/count-table.js';
import { readPastedHtml, readPastedText } from '../services/pasted-table.js';
import { guessSummary, readAgain, readSummary, summaryParts } from '../services/summary-table.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  // A table already pasted into a cell, to begin with.
  grid: { type: Array, default: null },
  kind: { type: String, required: true },
  locale: { type: String, required: true },
});
const emit = defineEmits(['take', 'close']);
const D = computed(() => directText(props.locale));
const ROLES = computed(() => SUMMARY_COLUMNS[props.kind]);
const element = ref(null);
const pasted = ref(null);
const text = ref('');
const notFound = ref(false);
const reading = ref(null);

function read(grid) {
  notFound.value = !grid.length || (grid.length === 1 && grid[0].length < 2);
  if (notFound.value) return;
  pasted.value = grid;
  reading.value = guessSummary(grid, props.kind);
}
const useText = (value) => { text.value = value; read(readPastedText(value).grid); };
function onPaste(event) {
  const plain = event.clipboardData?.getData('text/plain') ?? '';
  const html = readPastedHtml(event.clipboardData?.getData('text/html'));
  if (!plain && !html) return;
  event.preventDefault();
  if (html) read(html); else useText(plain);
}
const setReading = (patch) => { reading.value = readAgain(pasted.value, { ...reading.value, ...patch }); };
/** A number is one thing only: the one that was it before is not used. */
function setRole(index, role) {
  reading.value = { ...reading.value, roles: reading.value.roles.map((item, at) => (at === index ? role : item === role ? '' : item)) };
}
const again = () => { pasted.value = null; text.value = ''; void nextTick(() => element.value?.querySelector('textarea')?.focus()); };

const parts = computed(() => (pasted.value ? summaryParts(pasted.value, reading.value) : null));
const taken = computed(() => (pasted.value ? readSummary(pasted.value, reading.value) : null));
const refusal = computed(() => {
  if (!taken.value) return '';
  if (!taken.value.cells.some((row) => row.some(Boolean))) return D.value('noTable');
  return taken.value.cells.length > MAX_SIZE ? D.value('tooManyGroups', { n: MAX_SIZE }) : '';
});
const canTake = computed(() => Boolean(taken.value) && !refusal.value && !taken.value.problems.length);
const isName = (i, j) => { const { headerRows, nameColumns, transpose } = reading.value; return transpose ? j < headerRows || i < nameColumns : i < headerRows || j < nameColumns; };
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
    <dialog ref="element" class="paste-dialog m-auto w-[min(56rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 font-sans text-fg" aria-labelledby="paste-summary-title" @cancel.prevent="emit('close')">
      <div v-if="open" class="paste-dialog-body">
        <h2 id="paste-summary-title">{{ D('pasteTitle') }}</h2>
        <template v-if="!pasted">
          <p id="paste-summary-hint">{{ D(`paste.${kind}.hint`) }}</p>
          <textarea v-model="text" class="paste-area" spellcheck="false" aria-labelledby="paste-summary-title" aria-describedby="paste-summary-hint" @paste="onPaste"></textarea>
          <p v-if="notFound" class="paste-problem" role="alert">{{ D('noTable') }}</p>
        </template>
        <template v-else>
          <div class="paste-settings">
            <label>{{ D('groupsAre') }} <select class="paste-groups" :value="reading.transpose ? 'columns' : 'rows'" @change="setReading({ transpose: $event.target.value === 'columns', headerRows: reading.nameColumns, nameColumns: reading.headerRows })"><option v-for="side in ['rows', 'columns']" :key="side" :value="side">{{ D('groups.' + side) }}</option></select></label>
            <label>{{ D(reading.transpose ? 'nameColumns' : 'headerRows') }} <select :value="reading.headerRows" @change="setReading({ headerRows: Number($event.target.value) })"><option v-for="n in upTo(reading.transpose ? pasted[0].length : pasted.length)" :key="n" :value="n">{{ n }}</option></select></label>
            <label>{{ D(reading.transpose ? 'headerRows' : 'nameColumns') }} <select :value="reading.nameColumns" @change="setReading({ nameColumns: Number($event.target.value) })"><option v-for="n in upTo(reading.transpose ? pasted.length : pasted[0].length)" :key="n" :value="n">{{ n }}</option></select></label>
            <label v-if="parts.totalRow >= 0"><input type="checkbox" :checked="reading.dropTotal !== false" @change="reading = { ...reading, dropTotal: $event.target.checked }"> {{ D('dropTotal') }}</label>
          </div>
          <div class="paste-settings paste-roles" role="group" :aria-label="D('whatNumbers')">
            <strong>{{ D('whatNumbers') }}</strong>
            <label v-for="(role, index) in reading.roles" :key="index">{{ parts.rows[0]?.[index] || D('nth', { n: index + 1 }) }} = <select :value="role" @change="setRole(index, $event.target.value)"><option v-for="item in [...ROLES, '']" :key="item" :value="item">{{ D(item ? 'column.' + item : 'notUsed') }}</option></select></label>
          </div>
          <div class="paste-tables" tabindex="0" role="group" :aria-label="D('pasteTitle')">
            <section><h3>{{ D('pasted') }}</h3>
              <table class="paste-source"><tbody><tr v-for="(row, i) in pasted" :key="i"><td v-for="(cell, j) in row" :key="j" :class="{ name: isName(i, j) }">{{ cell }}</td></tr></tbody></table>
            </section>
            <section><h3>{{ D('taken') }}</h3>
              <table class="paste-taken">
                <thead><tr><th scope="col">{{ D('axis.group') }}</th><th v-for="role in ROLES" :key="role" scope="col">{{ D('column.' + role) }}</th></tr></thead>
                <tbody><tr v-for="(row, i) in taken.cells" :key="i"><th scope="row">{{ taken.names[i] }}</th><td v-for="(value, j) in row" :key="j">{{ value || '—' }}</td></tr></tbody>
              </table>
            </section>
          </div>
          <div v-if="refusal || taken.problems.length" class="paste-problem" role="alert">
            <p v-if="refusal">{{ refusal }}</p>
            <template v-else><p>{{ D(`paste.${kind}.cannot`) }}</p>
              <ul><li v-for="(item, index) in taken.problems.slice(0, 4)" :key="index">“{{ item }}”</li><li v-if="taken.problems.length > 4">…</li></ul></template>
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

<style scoped src="../styles/paste-dialog.css"></style>
