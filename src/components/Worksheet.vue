<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { jspreadsheetDictionaries } from '../i18n/jspreadsheet.js';
import 'jsuites/dist/jsuites.css';
import 'jspreadsheet-ce/dist/jspreadsheet.css';

const props = defineProps({ dataset: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const emit = defineEmits(['change', 'select-variable', 'select-range', 'reorder-variables']);
const host = ref(null);
let jspreadsheet = null;
let jspreadsheetPromise = null;
let mountVersion = 0;
let workbook = null;
let worksheetInstance = null;
let writingRowIds = false;

function configData() {
  const names = props.dataset.variables.map((v) => v.name);
  return {
    names,
    data: props.dataset.rows.map((row) => [row.__rowId, ...names.map((name) => row[name] ?? '')]),
    columns: [
      { type: 'text', title: '__row_id', width: 1, readOnly: true },
      ...props.dataset.variables.map((v) => ({
        type: ['number', 'integer'].includes(v.type) ? 'numeric' : 'text',
        title: v.name,
        width: Math.max(112, Math.min(220, v.name.length * 12 + 64)),
      })),
    ],
  };
}

function syncFromInstance(instance) {
  if (writingRowIds) return;
  const names = props.dataset.variables.map((v) => v.name);
  let rows;
  writingRowIds = true;
  try {
    rows = instance.getData().map((cells, index) => {
      const rowId = cells[0] || crypto.randomUUID();
      if (!cells[0] && instance.setValueFromCoords) instance.setValueFromCoords(0, index, rowId, true);
      const row = { __rowId: rowId };
      names.forEach((name, column) => {
        const value = cells[column + 1] ?? '';
        const variable = props.dataset.variables[column];
        row[name] = value === '' ? null : (['number', 'integer'].includes(variable.type) ? (Number.isFinite(Number(value)) ? Number(value) : String(value)) : String(value));
      });
      return row;
    });
  } finally {
    writingRowIds = false;
  }
  emit('change', rows);
}

async function mountGrid() {
  const element = host.value;
  if (!element) return;
  const request = ++mountVersion;
  if (!jspreadsheetPromise) jspreadsheetPromise = import('jspreadsheet-ce');
  const library = await jspreadsheetPromise;
  if (request !== mountVersion || !element.isConnected) return;
  jspreadsheet = library.default || library;
  if (workbook) jspreadsheet.destroy(element);
  const config = configData();
  jspreadsheet.setDictionary(jspreadsheetDictionaries[props.locale] || jspreadsheetDictionaries.en);
  worksheetInstance = null;
  workbook = jspreadsheet(element, {
    toolbar: true,
    onchange: syncFromInstance,
    oninsertrow: syncFromInstance,
    ondeleterow: syncFromInstance,
    onmoverow: syncFromInstance,
    onsort: syncFromInstance,
    onmovecolumn(instance, from, to, count) {
      const variables = props.dataset.variables.slice();
      const fromIndex = from - 1;
      const toIndex = to - 1;
      if (fromIndex < 0 || toIndex < 0 || fromIndex >= variables.length || toIndex >= variables.length) return;
      const moved = variables.splice(fromIndex, count || 1);
      variables.splice(toIndex, 0, ...moved);
      emit('reorder-variables', variables.map((variable) => variable.id));
    },
    onbeforeinsertcolumn: () => false,
    onbeforedeletecolumn: () => false,
    onload(spreadsheet) {
      if (!element.isConnected) { jspreadsheet.destroy(element); return; }
      if (request !== mountVersion) return;
      worksheetInstance = spreadsheet.worksheets?.[0] || null;
      if (worksheetInstance?.hideColumn) worksheetInstance.hideColumn(0);
    },
    onselection(instance, x1, y1, x2, y2) {
      const leftDataColumn = Math.max(1, Math.min(x1, x2));
      const variable = props.dataset.variables[leftDataColumn - 1];
      if (variable) emit('select-variable', variable.id);
      emit('select-range', { startRow: Math.min(y1, y2), endRow: Math.max(y1, y2), startColumn: Math.min(x1, x2), endColumn: Math.max(x1, x2) });
    },
    worksheets: [{
      data: config.data,
      columns: config.columns,
      minDimensions: [config.columns.length, config.data.length],
      filters: true,
      search: true,
      tableOverflow: true,
      tableHeight: 'calc(100vh - 300px)',
      columnDrag: true,
      rowDrag: true,
      allowInsertRow: true,
      allowManualInsertRow: true,
      allowDeleteRow: true,
      allowInsertColumn: false,
      allowManualInsertColumn: false,
      allowDeleteColumn: false,
      allowRenameColumn: false,
      editable: true,
      parseFormulas: true,
      secureFormulas: true,
    }],
  });
}

onMounted(mountGrid);
watch(() => props.dataset.id + '::' + props.dataset.variables.map((v) => [v.name, v.type, v.role].join(':')).join('|') + '::' + props.locale, mountGrid);
onBeforeUnmount(() => {
  mountVersion += 1;
  if (workbook && host.value && jspreadsheet) {
    jspreadsheet.destroy(host.value);
    workbook = null;
    worksheetInstance = null;
  }
});

function insertRow() {
  if (!worksheetInstance) return;
  worksheetInstance.insertRow();
  // Jspreadsheet CE may dispatch oninsertrow before getData() reflects the
  // inserted row. Synchronize once more after the public method returns.
  syncFromInstance(worksheetInstance);
}

defineExpose({ insertRow });
</script>

<template>
  <div class="worksheet-shell">
    <div ref="host" class="worksheet-host" aria-label="Editable research data worksheet"></div>
  </div>
</template>