<script setup>
// One result table in the form of a printed article: three rules, no colours, as wide as its content. Its text comes from
// services/result-table.js; copying, saving and the widths of the columns work as in Table 1.
import { computed, ref } from 'vue';
import ColumnResizer from './ColumnResizer.vue';
import FigureTip from './FigureTip.vue';
import TableOneExportMenu from './TableOneExportMenu.vue';
import { notify } from '../composables/useNotifications.js';
import { printing } from '../composables/usePrinting.js';
import { resultTableText } from '../i18n/result-tables.js';
import { tableOneLabel } from '../i18n/table-one.js';
import { limitsOf } from '../services/limits.js';
import { imageMatrix, resultMatrix } from '../services/result-table.js';
import { copyTable, saveTable } from '../services/table-export.js';
import { MIN_COLUMN_WIDTH, buildTableOneSvg, columnWidths, measureText } from '../services/table-one-image.js';

const props = defineProps({
  table: { type: Object, required: true },
  // The language of the result, and of the screen (the menu).
  locale: { type: String, required: true },
  uiLocale: { type: String, required: true },
  fileName: { type: String, default: 'rstats-studio-result' },
});
const L = computed(() => tableOneLabel(props.uiLocale));
const T = computed(() => resultTableText(props.uiLocale));
// The first column of confidence intervals has an explanation; other intervals (quartiles, prediction) have none.
const intervalColumn = computed(() => {
  const words = resultTableText(props.locale)('ci', { level: '|' }).split('|');
  return props.table.columns.findIndex(({ type, label }) => type === 'interval' && words.every((word) => String(label).includes(word)));
});
// So has the first column of p-values.
const tips = computed(() => ({ [intervalColumn.value]: 'interval', [props.table.columns.findIndex(({ type }) => type === 'p')]: 'pvalue' }));
const matrix = computed(() => resultMatrix(props.table, props.locale));
// A long table is folded on the screen; copies, files and the print have every row.
const FOLDED_ROWS = 20;
const open = ref(false);
const long = computed(() => matrix.value.body.length > FOLDED_ROWS + 5);
const shownRows = computed(() => (long.value && !open.value && !printing.value ? matrix.value.body.slice(0, FOLDED_ROWS) : matrix.value.body));
// Spreadsheets and other programs read "-", not the typographic minus.
const plainMatrix = computed(() => resultMatrix(props.table, props.locale, { minus: '-' }));

// Until a column is moved the table lays itself out; then every column has a width of its own.
const element = ref(null);
const kept = ref({});
const contentWidth = (index) => {
  const font = element.value ? getComputedStyle(element.value).fontFamily : undefined;
  return Math.ceil(limitsOf([matrix.value.header[index], ...matrix.value.body.map((row, at) => row[index] + matrix.value.pads[at][index])].map((text) => measureText(text, { bold: true, font })))[1]) + (tips.value[index] ? 52 : 26);
};
const widths = computed(() => columnWidths(matrix.value.columnKeys, kept.value, contentWidth));
function resize(key, width) {
  const now = Object.fromEntries([...element.value.querySelectorAll('thead th')].map((th, index) => [matrix.value.columnKeys[index], Math.ceil(th.getBoundingClientRect().width)]));
  kept.value = { ...now, ...kept.value, [key]: width };
}

const svg = () => buildTableOneSvg(imageMatrix(matrix.value), widths.value, props.table.title);
const source = (kind) => ({ matrix: ['html', 'png', 'svg'].includes(kind) ? matrix.value : plainMatrix.value, svg, name: `${props.fileName}-${props.table.id}`, title: props.table.title, lang: props.locale });
async function copy(kind) {
  try { await copyTable(kind, source(kind)); notify(L.value('tableOneCopied'), { tone: 'success' }); } catch { notify(L.value('tableOneCopyFailed'), { tone: 'error' }); }
}
async function save(kind) {
  try { await saveTable(kind, source(kind)); } catch { notify(L.value('tableOneSaveFailed'), { tone: 'error' }); }
}
</script>

<template>
  <figure class="result-figure-table" :data-table="table.id">
    <div class="paper-table-head">
      <figcaption :id="`result-table-${table.id}`">{{ table.title }}</figcaption>
      <TableOneExportMenu :label="L" @copy="copy" @save="save" />
    </div>
    <div class="paper-table-scroll">
      <table ref="element" class="paper-table" :class="{ 'has-widths': widths }" :aria-labelledby="`result-table-${table.id}`" :style="widths ? { width: widths.reduce((sum, width) => sum + width, 0) + 'px' } : null">
        <colgroup v-if="widths"><col v-for="(width, index) in widths" :key="matrix.columnKeys[index]" :style="{ width: width + 'px' }"></colgroup>
        <thead><tr>
          <th v-for="(column, index) in table.columns" :key="column.key" scope="col" :class="{ 'is-text': column.type === 'text' }">{{ matrix.header[index] }}<FigureTip v-if="tips[index]" :name="tips[index]" :locale="uiLocale" /><ColumnResizer :label="L('tableOneColumnWidth', { name: matrix.header[index] })" :min="MIN_COLUMN_WIDTH" @resize="resize(column.key, $event)" @fit="resize(column.key, Math.max(MIN_COLUMN_WIDTH, contentWidth(index)))" /></th>
        </tr></thead>
        <tbody>
          <tr v-for="(row, at) in shownRows" :key="at">
            <component :is="table.columns[index].type === 'text' && index === 0 ? 'th' : 'td'" v-for="(text, index) in row" :key="table.columns[index].key" :scope="table.columns[index].type === 'text' && index === 0 ? 'row' : undefined"
              :class="{ 'is-text': table.columns[index].type === 'text', 'is-long': text.length > 40 }" :data-column="table.columns[index].key"><span class="paper-table-value" :data-pad="matrix.pads[at][index] || null">{{ text }}</span></component>
          </tr>
        </tbody>
      </table>
    </div>
    <button v-if="long" type="button" class="ui-button ui-button--text paper-table-more" :aria-expanded="open" @click="open = !open">{{ open ? T('hideRows') : T('showRows', { n: matrix.body.length }) }}</button>
    <p v-for="note in matrix.notes" :key="note" class="paper-table-note">{{ note }}</p>
    <button v-if="widths" type="button" class="ui-button ui-button--text" @click="kept = {}">{{ L('tableOneResetWidths') }}</button>
  </figure>
</template>

<style scoped>
/* As wide as its table, and the menu beside its title; a wider table scrolls in its frame. */
.result-figure-table { width: fit-content; min-width: min(100%, 24rem); max-width: 100%; margin: 14px 0 24px; }
.paper-table-head { display: flex; align-items: center; gap: 12px; margin-bottom: 6px; }
.paper-table-head figcaption { min-width: 0; overflow-wrap: anywhere; color: var(--theme-text-primary); font-size: 16px; font-weight: 700; }
.paper-table-scroll { max-width: 100%; overflow-x: auto; }
.paper-table { border-collapse: collapse; border-block: 2px solid var(--theme-text-primary); color: var(--theme-text-primary); font-size: 15px; line-height: 1.5; font-variant-numeric: tabular-nums; }
.paper-table th, .paper-table td { padding: 8px 12px; text-align: right; vertical-align: top; white-space: nowrap; }
.paper-table .is-text { text-align: left; }
.paper-table thead th { position: relative; border-bottom: 1px solid var(--theme-text-primary); font-weight: 700; vertical-align: bottom; }
/* A long heading breaks between its words before the table has to scroll. */
.paper-table thead th { white-space: normal; word-break: keep-all; }
/* So do the names of the rows: the numbers beside them stay in sight. */
.paper-table tbody th { min-width: 8em; font-weight: 400; white-space: normal; word-break: keep-all; overflow-wrap: anywhere; }
/* A sentence or a list of numbers in a cell. */
.paper-table tbody .is-long { min-width: 16em; max-width: 32em; white-space: normal; overflow-wrap: anywhere; }
/* The handles of the column widths would look like vertical rules: only while the headings are pointed at or in use. */
@media (hover: hover) {
  .paper-table thead :deep(.column-resizer) { opacity: 0; }
  .paper-table thead:hover :deep(.column-resizer), .paper-table thead:focus-within :deep(.column-resizer) { opacity: 1; }
}
/* The room of the missing digits: seen by nobody and not copied with a selection. */
.paper-table-value[data-pad]::after { content: attr(data-pad); visibility: hidden; }
.paper-table.has-widths { table-layout: fixed; }
.paper-table.has-widths th, .paper-table.has-widths td { white-space: normal; overflow-wrap: anywhere; }
.paper-table-note { margin: 6px 0 0; color: var(--theme-text-secondary); font-size: 14px; line-height: 1.6; }
@media (max-width: 600px) { .paper-table th, .paper-table td { padding-inline: 9px; } }
@media print {
  .paper-table-scroll { overflow: visible; }
  .paper-table { font-size: 12px; }
  /* Results are printed with a grid (main.css); these tables keep their three rules. */
  .paper-table th, .paper-table td { padding: 5px 8px !important; border: 0 !important; }
  .paper-table thead th { border-bottom: 1px solid #000 !important; }
  .paper-table { border-block: 2px solid #000 !important; border-inline: 0 !important; }
  .paper-table-head :deep(button), .paper-table thead :deep(.figure-tip), .paper-table-more { display: none; }
  .result-figure-table { break-inside: avoid; }
}
</style>
