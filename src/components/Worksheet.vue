<script setup>
import { computed, createApp, h, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import ColumnMiniDistribution from './ColumnMiniDistribution.vue';
import { distributionKind } from '../services/mini-distribution.js';
import { jspreadsheetDictionaries } from '../i18n/jspreadsheet.js';
import { mergeWorksheetRows } from '../services/worksheet-sync.js';
import { formatTemporalValue } from '../services/temporal-display.js';
import { isUserMissing } from '../services/data-definitions.js';
import { worksheetEditMessages } from '../i18n/app-copy.js';
import 'jsuites/dist/jsuites.css';
import 'jspreadsheet-ce/dist/jspreadsheet.css';
import 'jspreadsheet-ce/dist/jspreadsheet.themes.css';

const props = defineProps({ dataset: { type: Object, required: true }, locale: { type: String, default: 'en' } });
const worksheetRegionLabel = computed(() => ({
  en: 'Editable research data worksheet',
  ja: '編集可能な研究データワークシート',
  zh: '可编辑的研究数据工作表',
  ko: '편집 가능한 연구 데이터 워크시트',
  es: 'Hoja de datos de investigación editable',
  de: 'Bearbeitbares Forschungsdaten-Arbeitsblatt',
  fr: 'Feuille de données de recherche modifiable',
  'pt-BR': 'Planilha de dados de pesquisa editável',
}[props.locale] || 'Editable research data worksheet'));
// Column operations change the dataset's variables, so they go to the parent; row operations
// edit the grid and are synchronised like typing.
const emit = defineEmits(['change', 'select-variable', 'select-range', 'reorder-variables',
  'insert-variable', 'delete-variable', 'convert-variable', 'exclude-variable', 'compute-variable']);
const menuCopy = computed(() => worksheetEditMessages[props.locale] || worksheetEditMessages.en);
const host = ref(null);
let jspreadsheet = null;
let jspreadsheetPromise = null;
let mountVersion = 0;
let workbook = null;
let worksheetInstance = null;
let writingRowIds = false;

function renderTemporalCell(cell, value, temporalType, locale) {
  const formatted = formatTemporalValue(value, temporalType, locale);
  if (formatted !== value) cell.textContent = formatted;
}

// Cells holding a user-defined missing code keep their value but are marked (see main.css).
function markUserMissing(cell, value, variable) {
  const missing = isUserMissing(variable, value);
  cell.classList.toggle('worksheet-user-missing', missing);
  if (missing) cell.title = missingCellTitle.value;
  else if (cell.title === missingCellTitle.value) cell.removeAttribute('title');
}
const missingCellTitle = computed(() => ({
  en: 'Treated as missing in analyses', ja: '分析では欠損として扱います', zh: '在分析中视为缺失', ko: '분석에서 결측으로 처리합니다',
  es: 'Se trata como perdido en los análisis', de: 'In Analysen als fehlend behandelt', fr: 'Traité comme manquant dans les analyses',
  'pt-BR': 'Tratado como ausente nas análises',
}[props.locale] || 'Treated as missing in analyses'));
const hasMissingDefinition = (variable) => Boolean(variable.missingCodes?.length || variable.missingRange);

function configData() {
  const names = props.dataset.variables.map((v) => v.name);
  return {
    names,
    data: props.dataset.rows.map((row) => [row.__rowId, ...names.map((name) => row[name] ?? '')]),
    columns: [
      { type: 'text', title: '__row_id', width: 1, readOnly: true },
      ...props.dataset.variables.map((v) => {
        const numeric = ['number', 'integer'].includes(v.type);
        const temporalType = v.source?.type;
        const renderTemporal = !numeric && ['date', 'datetime', 'time'].includes(temporalType);
        return {
          type: numeric ? 'numeric' : 'text',
          title: v.name,
          // Columns with a header mini distribution get room for its 48px box.
          width: Math.max(112, Math.min(220, v.name.length * 12 + 64)) + (distributionKind(v) ? 46 : 0),
          ...(renderTemporal || hasMissingDefinition(v) ? {
            render: (cell, value) => {
              if (renderTemporal) renderTemporalCell(cell, value, temporalType, props.locale);
              if (hasMissingDefinition(v)) markUserMissing(cell, value, v);
            },
          } : {}),
        };
      }),
    ],
  };
}

function syncFromInstance(instance) {
  if (writingRowIds) return;
  let rows;
  writingRowIds = true;
  try {
    const usedRowIds = new Set();
    const cells = instance.getData().map((values, index) => {
      let rowId = values[0];
      if (!rowId || usedRowIds.has(rowId)) {
        rowId = crypto.randomUUID();
        if (instance.setValueFromCoords) instance.setValueFromCoords(0, index, rowId, true);
      }
      usedRowIds.add(rowId);
      return [rowId, ...values.slice(1)];
    });
    rows = mergeWorksheetRows(cells, props.dataset.variables, props.dataset.rows);
  } finally {
    writingRowIds = false;
  }
  emit('change', rows);
}

// Header mini distributions: each data column header shows the column name and a
// ColumnMiniDistribution (mounted as its own small Vue app) whose values follow the dataset.
const headerMinis = [];
function clearHeaderMinis() {
  for (const mini of headerMinis.splice(0)) mini.app.unmount();
}
function columnValues(name) {
  const variable = props.dataset.variables.find((item) => item.name === name);
  return props.dataset.rows.map((row) => (variable && isUserMissing(variable, row[name]) ? null : row[name]));
}
function updateHeaderOffset(element) {
  // Two sticky header rows (titles, filters): the filter row sits below the title row.
  const titleRow = element.querySelector('thead tr:first-child');
  if (titleRow) element.style.setProperty('--worksheet-title-row-height', titleRow.getBoundingClientRect().height + 'px');
}
function decorateHeaders(element) {
  clearHeaderMinis();
  const titleRow = element.querySelector('thead tr:first-child');
  if (!titleRow) return;
  props.dataset.variables.forEach((variable, index) => {
    const kind = distributionKind(variable);
    const cell = titleRow.querySelector('td[data-x="' + (index + 1) + '"]');
    if (!kind || !cell || variable.excluded) return;
    const name = document.createElement('span');
    name.className = 'worksheet-header-name';
    name.textContent = cell.textContent;
    const host = document.createElement('span');
    host.className = 'worksheet-header-mini';
    const wrapper = document.createElement('span');
    wrapper.className = 'worksheet-header-cell';
    wrapper.append(name, host);
    cell.replaceChildren(wrapper);
    const state = reactive({ values: columnValues(variable.name) });
    const label = variable.label || variable.name;
    const app = createApp({ render: () => h(ColumnMiniDistribution, { values: state.values, kind, locale: props.locale, label }) });
    app.mount(host);
    headerMinis.push({ app, state, name: variable.name });
  });
  updateHeaderOffset(element);
}
watch(() => props.dataset.revision, () => {
  for (const mini of headerMinis) mini.state.values = columnValues(mini.name);
});

// Right-click menu (replaces Jspreadsheet's default). Grid column x is data column x - 1
// (column 0 holds the hidden row ids).
function contextMenu(instance, colIndex, rowIndex, event, items, role) {
  const copy = menuCopy.value;
  // A click on the name or mini distribution inside a header cell reaches us without the column.
  const headerCell = event?.target?.closest?.('thead td[data-x]');
  const header = role === 'header' || Boolean(headerCell);
  const x = headerCell ? Number(headerCell.dataset.x) : colIndex === null ? null : Number(colIndex);
  const y = header || rowIndex === null ? null : Number(rowIndex);
  const variable = x !== null && x >= 1 ? props.dataset.variables[x - 1] : null;
  const menu = [];
  if (variable) {
    const position = x - 1;
    menu.push(
      { title: copy.insertColumnLeft, onclick: () => emit('insert-variable', { position }) },
      { title: copy.insertColumnRight, onclick: () => emit('insert-variable', { position: position + 1 }) },
      { title: copy.computeColumn, onclick: () => emit('compute-variable', { position: position + 1 }) },
      { type: 'line' },
      { title: copy.sortAscending, onclick: () => instance.orderBy(x, 0) },
      { title: copy.sortDescending, onclick: () => instance.orderBy(x, 1) },
      { type: 'line' },
      ['number', 'integer'].includes(variable.type)
        ? { title: copy.convertToText, onclick: () => emit('convert-variable', variable.id, 'text') }
        : { title: copy.convertToNumber, onclick: () => emit('convert-variable', variable.id, 'number') },
      { title: copy.excludeColumn, onclick: () => emit('exclude-variable', variable.id) },
      { title: copy.deleteColumn, disabled: props.dataset.variables.length <= 1, onclick: () => emit('delete-variable', variable.id) },
    );
  }
  if (y !== null && Number.isInteger(y) && y >= 0) {
    if (menu.length) menu.push({ type: 'line' });
    menu.push(
      { title: copy.insertRowAbove, onclick: () => { instance.insertRow(1, y, true); syncFromInstance(instance); } },
      { title: copy.insertRowBelow, onclick: () => { instance.insertRow(1, y, false); syncFromInstance(instance); } },
      { title: copy.deleteRows, disabled: props.dataset.rows.length <= 1, onclick: () => deleteSelectedRows(instance, y) },
    );
  }
  return menu.length ? menu : false;
}
function deleteSelectedRows(instance, fallbackRow) {
  const [, y1, , y2] = instance.getSelection?.() || [];
  const from = Number.isInteger(y1) ? Math.min(y1, y2) : fallbackRow;
  const count = Number.isInteger(y1) ? Math.abs(y2 - y1) + 1 : 1;
  if (count >= props.dataset.rows.length) return;
  instance.deleteRow(from, count);
  syncFromInstance(instance);
}

async function mountGrid() {
  const element = host.value;
  if (!element) return;
  const request = ++mountVersion;
  if (!jspreadsheetPromise) jspreadsheetPromise = import('jspreadsheet-ce');
  const library = await jspreadsheetPromise;
  if (request !== mountVersion || !element.isConnected) return;
  jspreadsheet = library.default || library;
  clearHeaderMinis();
  if (workbook) jspreadsheet.destroy(element);
  const config = configData();
  jspreadsheet.setDictionary(jspreadsheetDictionaries[props.locale] || jspreadsheetDictionaries.en);
  worksheetInstance = null;
  workbook = jspreadsheet(element, {
    toolbar: true,
    contextMenu,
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
      if (worksheetInstance?.hideColumn) {
        worksheetInstance.hideColumn(0);
        props.dataset.variables.forEach((variable, index) => { if (variable.excluded) worksheetInstance.hideColumn(index + 1); });
      }
      decorateHeaders(element);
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
// Remount when the columns or their definitions change (missing codes change how cells are marked).
watch(() => props.dataset.id + '::' + props.dataset.variables.map((v) => [v.name, v.type, v.role, v.excluded ? 1 : 0,
  JSON.stringify(v.missingCodes || []), JSON.stringify(v.missingRange || null)].join(':')).join('|') + '::' + props.locale, mountGrid);
onBeforeUnmount(() => {
  mountVersion += 1;
  clearHeaderMinis();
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
    <div ref="host" class="worksheet-host" role="region" :aria-label="worksheetRegionLabel"></div>
  </div>
</template>