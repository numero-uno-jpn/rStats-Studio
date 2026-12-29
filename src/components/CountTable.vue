<script setup>
// The table of counts typed by hand. It behaves as the direct input of Reactive stat (EMUYN): the table is there from the
// start, the part in use grows with what is typed, and an empty cell inside it shows a pale 0 and counts as 0.
import { computed, nextTick, ref, toRaw, watch } from 'vue';
import { directText } from '../i18n/direct-entry.js';
import { activeSize, isSquareKind, isSummaryKind, isWhole, plainText, putCells, putName, shownSize } from '../services/count-table.js';
import { findTotals, isPlainNumbers, readPastedHtml, readPastedText } from '../services/pasted-table.js';
import { notify } from '../composables/useNotifications.js';
import { unlessTyping } from '../services/typing.js';

const props = defineProps({
  table: { type: Object, required: true },
  // { rows, columns }: the names as shown, and what the rows and the columns are.
  names: { type: Object, required: true },
  axes: { type: Object, required: true },
  locale: { type: String, required: true },
});
// `paste-grid`: a pasted table with headings or totals, to be looked at before it is taken in.
const emit = defineEmits(['update', 'paste-grid']);
const D = computed(() => directText(props.locale));
const element = ref(null);
const shown = computed(() => shownSize(props.table));
const used = computed(() => activeSize(props.table));
// One row for each group: the columns are what they are, and an empty cell is not a 0.
const isSummary = computed(() => isSummaryKind(props.table.kind));
const inUse = (i, j) => i < used.value.rows && j < used.value.columns;
const ownName = (side, index) => (side === 'rows' && !isSquareKind(props.table.kind) ? props.table.rowNames : props.table.columnNames)[index] ?? '';

// What is being typed is left alone until the cell is left ("1." on the way to "1.5", an input method composing).
const editing = ref(null);
// Another kind of table: what was being typed belongs to the one before.
watch(() => props.table.kind, () => { editing.value = null; });
const isEdited = (i, j) => editing.value?.row === i && editing.value?.column === j;
const cellText = (i, j) => (isEdited(i, j) ? editing.value.text : String(props.table.cells[i]?.[j] ?? ''));

/** Puts texts in from a cell on; everything that was corrected is told in one message. */
function put(block, row, column, remarks = [], locale = undefined) {
  const { table, problems, cut } = putCells(toRaw(props.table), block, row, column, locale);
  emit('update', table);
  const told = ['notNumber', 'notWhole', 'range'].flatMap((problem) => {
    const items = [...new Set(problems.filter((item) => item.problem === problem).map((item) => item.text))];
    return items.length ? [D.value(`cell.${problem}`, { items: items.slice(0, 5).join(', ') + (items.length > 5 ? ' …' : '') })] : [];
  });
  const message = [...remarks, ...told, ...(cut ? [D.value('cut')] : [])].join('\n');
  if (message) notify(message, { tone: told.length || cut ? 'warning' : 'info' });
}
function onInput(event, row, column) {
  editing.value = { row, column, text: event.target.value };
  const text = plainText(event.target.value);
  // A complete number counts at once; anything else waits until the cell is left.
  if (!event.isComposing && isWhole(props.table.kind, column, text, props.locale)) emit('update', putCells(toRaw(props.table), [[text]], row, column, props.locale).table);
}
function leave(row, column) {
  if (!isEdited(row, column)) return;
  const { text } = editing.value;
  editing.value = null;
  put([[text]], row, column, [], props.locale);
}

const cellAt = (row, column) => element.value?.querySelector(`[data-cell="${row}:${column}"]`);
async function move(row, column) {
  await nextTick();
  cellAt(row, column)?.focus();
}
function onKeydown(event, row, column) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  const { selectionStart, selectionEnd, value } = event.target;
  const whole = selectionStart === 0 && selectionEnd === value.length;
  const [down, along] = {
    Enter: [event.shiftKey ? -1 : 1, 0], ArrowDown: [1, 0], ArrowUp: [-1, 0],
    // Inside a text the left and right arrows move the caret.
    ArrowRight: [0, whole || selectionStart === value.length ? 1 : 0], ArrowLeft: [0, whole || selectionEnd === 0 ? -1 : 0],
  }[event.key] ?? [0, 0];
  if (event.shiftKey && event.key !== 'Enter') return;
  if (!down && !along) return;
  event.preventDefault();
  // Entering the last number may add a row: the cell is left first, so that the row is there.
  if (row >= 0 && column >= 0) leave(row, column);
  void move(row + down, column + along);
}

function onPaste(event, row, column) {
  const html = readPastedHtml(event.clipboardData?.getData('text/html'));
  const { grid, thousands } = html ? { grid: html, thousands: false } : readPastedText(event.clipboardData?.getData('text/plain'));
  // One value goes into the field as any text does.
  if (!grid.length || (grid.length === 1 && grid[0].length === 1)) return;
  event.preventDefault();
  const totals = isSummary.value ? { dropRow: -1, dropColumn: -1 } : findTotals(grid, { headerRows: 0, nameColumns: 0 });
  if (row >= 0 && column >= 0 && isPlainNumbers(grid) && totals.dropRow < 0 && totals.dropColumn < 0) {
    editing.value = null;
    put(grid, row, column, thousands ? [D.value('thousands')] : []);
  } else emit('paste-grid', grid);
}
</script>

<template>
  <div class="count-table-scroll">
    <table ref="element" class="count-table" :class="{ 'is-summary': isSummary }">
      <thead>
        <tr>
          <td class="count-table-corner"><span>{{ axes.rowName }} ↓</span><span v-if="axes.columnName">{{ axes.columnName }} →</span></td>
          <th v-for="(name, j) in names.columns.slice(0, shown.columns)" :key="j" scope="col" :class="{ 'in-use': inUse(0, j) }">
            <span v-if="isSummary" class="count-table-fixed">{{ name }}</span>
            <input v-else type="text" autocomplete="off" maxlength="60" :data-cell="'-1:' + j" :value="unlessTyping('-1:' + j, ownName('columns', j))" :placeholder="name" :aria-label="D('nameOf', { name })"
              @focus="$event.target.select()" @change="emit('update', putName(toRaw(table), 'columns', j, $event.target.value))" @keydown="onKeydown($event, -1, j)" @paste="onPaste($event, -1, j)">
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(rowName, i) in names.rows.slice(0, shown.rows)" :key="i">
          <th scope="row" :class="{ 'in-use': inUse(i, 0) }">
            <input type="text" autocomplete="off" maxlength="60" :data-cell="i + ':-1'" :value="unlessTyping(i + ':-1', ownName('rows', i))" :placeholder="rowName" :aria-label="D('nameOf', { name: rowName })"
              @focus="$event.target.select()" @change="emit('update', putName(toRaw(table), 'rows', i, $event.target.value))" @keydown="onKeydown($event, i, -1)" @paste="onPaste($event, i, -1)">
          </th>
          <td v-for="(columnName, j) in names.columns.slice(0, shown.columns)" :key="j"
            :class="{ 'in-use': inUse(i, j), 'last-row': inUse(i, j) && i === used.rows - 1, 'last-column': inUse(i, j) && j === used.columns - 1 }">
            <input type="text" :inputmode="table.kind === 'means' && j < 2 ? (j ? 'decimal' : 'text') : 'numeric'" size="1" autocomplete="off" :data-cell="i + ':' + j" :value="cellText(i, j)" :placeholder="inUse(i, j) && !isSummary ? '0' : ''" :aria-label="rowName + ' × ' + columnName"
              @focus="$event.target.select()" @input="onInput($event, i, j)" @compositionend="onInput($event, i, j)" @blur="leave(i, j)" @keydown="onKeydown($event, i, j)" @paste="onPaste($event, i, j)">
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.count-table-scroll { overflow-x: auto; max-width: 100%; }
.count-table { --in-use: color-mix(in srgb, var(--theme-success) 14%, var(--theme-input-bg)); border-collapse: collapse; font-variant-numeric: tabular-nums; }
.count-table th, .count-table td { min-width: 64px; padding: 0; border: 1px solid var(--theme-border); background: var(--theme-input-bg); font-weight: 400; }
.count-table th { min-width: 84px; background: var(--theme-bg-tertiary); }
.count-table th.in-use { font-weight: 700; }
.count-table td.in-use { background: var(--in-use); }
/* Not by colour alone: the part in use has an edge. */
.count-table td.last-row { border-bottom: 2px solid var(--theme-success); }
.count-table td.last-column { border-right: 2px solid var(--theme-success); }
.count-table-corner { padding: 4px 8px !important; border: 0 !important; background: transparent !important; color: var(--theme-text-secondary); font-size: 12px; line-height: 1.4; }
.count-table-corner span { display: block; white-space: nowrap; }
.count-table-corner span + span { text-align: right; }
.count-table input { box-sizing: border-box; width: 100%; min-height: 36px; margin: 0; padding: 4px 8px; border: 0; border-radius: 0; background: transparent; color: var(--theme-text-primary); font: inherit; font-size: 15px; }
/* Its few columns fit the left pane beside the names. */
.count-table.is-summary td, .count-table.is-summary thead th { min-width: 58px; }
.count-table.is-summary td input { padding: 4px 6px; }
.count-table-fixed { display: block; padding: 4px 6px; text-align: right; font-size: 15px; }
.count-table td input { text-align: right; }
/* A column is as wide as its name, within limits. */
.count-table th input { width: 96px; text-overflow: ellipsis; }
@supports (field-sizing: content) { .count-table th input { field-sizing: content; width: auto; min-width: 88px; max-width: 200px; } }
.count-table input::placeholder { color: var(--theme-text-secondary); opacity: 1; }
.count-table input:focus-visible { outline: 3px solid var(--dads-focus); outline-offset: -3px; }
@media (forced-colors: active) { .count-table td.last-row, .count-table td.last-column { border-color: Highlight; } }
</style>
