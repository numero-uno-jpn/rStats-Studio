<script setup>
import AppIcon from './AppIcon.vue';
import { iconHtml } from './icons.js';
import { computed, createApp, h, nextTick, onBeforeUnmount, onMounted, ref, shallowReactive, toRaw, watch } from 'vue';
import { headerLayout } from '../services/worksheet-header.js';
import ColumnMiniDistribution from './ColumnMiniDistribution.vue';
import WorksheetSearchDialog from './WorksheetSearchDialog.vue';
import { distributionKind } from '../services/mini-distribution.js';
import { columnDistribution } from '../services/column-distribution.js';
import { canInsertBeside, readLongData } from '../services/worksheet-long.js';
import { FIRST_ROWS, WINDOW_FROM, windowWorksheet } from '../services/worksheet-window.js';
import { jspreadsheetDictionaries } from '../i18n/jspreadsheet.js';
import { mergeWorksheetRows } from '../services/worksheet-sync.js';
import { formatTemporalValue } from '../services/temporal-display.js';
import { buildAnalysisDataset, isUserMissing } from '../services/data-definitions.js';
import { reshapeText } from '../i18n/data-reshape.js';
import { resultColumnText } from '../i18n/result-columns.js';
import { isComputed, isLive, isResultColumn } from '../services/transforms/derived-columns.js';
import { transformText } from '../i18n/data-transform.js';
import { columnTitles } from '../services/column-title.js';
import { rowFilterMessages, variableInspectorMessages, worksheetEditMessages } from '../i18n/app-copy.js';
import 'jsuites/dist/jsuites.css';
import 'jspreadsheet-ce/dist/jspreadsheet.css';
import 'jspreadsheet-ce/dist/jspreadsheet.themes.css';

const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // The ids of the columns made from a result that has changed since (analyses/result-columns.js).
  differing: { type: Array, default: () => [] },
});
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
  'insert-variable', 'delete-variable', 'convert-variable', 'exclude-variable', 'transform-variable', 'edit-transform', 'fix-transform', 'set-role', 'inspect-variable']);
const menuCopy = computed(() => worksheetEditMessages[props.locale] || worksheetEditMessages.en);
const T = computed(() => transformText(props.locale));
const inspectorCopy = computed(() => variableInspectorMessages[props.locale] || variableInspectorMessages.en);
// The rows and the columns without Vue's proxies: every cell is read after every edit, which takes seconds through them.
const plainRows = () => toRaw(toRaw(props.dataset).rows).map(toRaw);
const plainVariables = () => toRaw(toRaw(props.dataset).variables).map(toRaw);

const host = ref(null);
let jspreadsheet = null;
let jspreadsheetPromise = null;
let mountVersion = 0;
let workbook = null;
let worksheetInstance = null;
// Large data only: which rows are in the page (services/worksheet-window.js).
let rowWindow = null;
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

const titles = computed(() => columnTitles(props.dataset.variables));
const titleOf = (variable) => titles.value.get(variable.id) ?? variable.name;
const layoutOf = (variable) => headerLayout({
  title: titleOf(variable), mini: Boolean(distributionKind(variable)), mark: isComputed(variable), plain: Boolean(variable.excluded), values: props.dataset.rows.slice(0, 200).map((row) => row[variable.name]),
});
// A 0 is given to the library as text: it compares an edited cell by ==, where 0 and the empty text are the same, so that
// a 0 that is emptied would stay 0.
const gridValue = (value) => (value === 0 ? '0' : value ?? '');
function configData() {
  const names = props.dataset.variables.map((v) => v.name);
  return {
    names,
    data: plainRows().map((row) => [row.__rowId, ...names.map((name) => gridValue(row[name]))]),
    columns: [
      { type: 'text', title: '__row_id', width: 1, readOnly: true },
      ...props.dataset.variables.map((v) => {
        const numeric = ['number', 'integer'].includes(v.type);
        const temporalType = v.source?.type;
        const renderTemporal = !numeric && ['date', 'datetime', 'time'].includes(temporalType);
        return {
          type: numeric ? 'numeric' : 'text',
          allowEmpty: true, // otherwise the library makes an emptied number 0, not missing
          title: titleOf(v),
          width: layoutOf(v).width,
          readOnly: isComputed(v),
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

// Whether the grid shows the columns the dataset has now (not while it is being drawn again for others).
let mountedVersion = 0;
const isCurrent = () => Boolean(worksheetInstance) && mountedVersion === mountVersion;
// A change that came from the grid: the watch below leaves it to the check after it.
let ownChange = false;

// The grid tells of a paste cell by cell: read once after all of it, it is one change (one step of Undo, one notice).
let queued = false;
function queueSync(instance) {
  if (writingRowIds) return;
  keepShownRows(instance);
  if (queued) return;
  queued = true;
  queueMicrotask(() => { queued = false; if (instance === worksheetInstance) syncFromInstance(instance); });
}
function syncFromInstance(instance) {
  if (writingRowIds || !isCurrent()) return;
  rowWindow?.fill();
  keepShownRows(instance);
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
    rows = mergeWorksheetRows(cells, plainVariables(), plainRows());
  } finally {
    writingRowIds = false;
  }
  ownChange = true;
  emit('change', rows);
  // The cell shows what was stored: " " in a numeric column is a missing value, "1.0" is 1.
  nextTick(() => { ownChange = false; syncToInstance(); });
}

// The dataset holds the values; the grid shows them. After any change that did not come from the grid (undo, rows removed
// by "Tidy the data", another project, …) the cells are written again, else the next edit would put the old ones back.
function syncToInstance() {
  if (!isCurrent() || writingRowIds) return;
  rowWindow?.fill();
  const grid = worksheetInstance.options.data;
  const [rows, variables] = [plainRows(), plainVariables()];
  if (grid.length !== rows.length || rows.some((row, y) => grid[y][0] !== row.__rowId)) { mountGrid({ keepPlace: true }); return; }
  writingRowIds = true;
  try {
    rows.forEach((row, y) => {
      variables.forEach(({ name }, index) => {
        const value = gridValue(row[name]);
        if (String(grid[y][index + 1] ?? '') !== String(value)) worksheetInstance.setValueFromCoords(index + 1, y, value, true);
      });
    });
  } finally { writingRowIds = false; }
}

// While a filter under the headers hides rows, Jspreadsheet keeps the places of those shown (`results`) and does not move
// them when rows are added or removed. It marks the rows hidden (in large data, also a row shown may be out of the table).
const isShown = (instance, y) => Boolean(instance.rows?.[y]) && instance.rows[y].element.style.display !== 'none';
// The filter hides rows in the view only; the analyses use them all. Said above the grid while it is on: the library tells
// nobody, so `results` is watched (it is filled after it is set).
const viewOnly = ref(null);
function watchFilter(instance) {
  let results = instance.results ?? null;
  viewOnly.value = null;
  Object.defineProperty(instance, 'results', { configurable: true, enumerable: true, get: () => results, set(next) {
    results = next;
    queueMicrotask(() => {
      if (instance !== worksheetInstance) return;
      const total = instance.rows.length;
      viewOnly.value = results && results.length < total ? { shown: results.length, total } : null;
    });
  } });
}
const showAllRows = () => worksheetInstance?.resetFilters();
function keepShownRows(instance) {
  if (instance.results) instance.results = instance.rows.flatMap((_, y) => (isShown(instance, y) ? [y] : []));
}

// Header mini distributions: each data column header shows the column name and a
// ColumnMiniDistribution (mounted as its own small Vue app) whose values follow the dataset.
const headerMinis = [];
// The header row gets lower or higher when a column is made wider or narrower by hand.
let headerObserver = null;
function clearHeaderMinis() {
  headerObserver?.disconnect();
  headerObserver = null;
  for (const mini of headerMinis.splice(0)) mini.app.unmount();
}
const LOADING = { status: 'loading', bars: [], stats: null };
// The calculation is shared with the data overview and the column pickers.
async function fillMini(mini) {
  const turn = (mini.turn = (mini.turn ?? 0) + 1);
  const variable = plainVariables().find((item) => item.name === mini.name);
  let next = { status: 'unavailable', bars: [], stats: null };
  try { if (variable) next = await columnDistribution(props.dataset, variable); } catch { /* unavailable */ }
  if (turn === mini.turn) mini.state.distribution = next;
}
function updateHeaderOffset(element) {
  // Two sticky header rows (titles, filters): the filter row sits below the title row.
  const titleRow = element.querySelector('thead tr:first-child');
  if (titleRow) element.style.setProperty('--worksheet-title-row-height', titleRow.getBoundingClientRect().height + 'px');
}
function showMark(mark, variable) {
  const differs = props.differing.includes(variable.id);
  mark.classList.toggle('is-differing', differs);
  mark.innerHTML = iconHtml(differs ? 'stale' : 'derived');
  mark.title = !isResultColumn(variable) ? T.value('followsSources') : resultColumnText(props.locale)(differs ? 'state.differs' : 'fromResult');
  if (differs) {
    mark.setAttribute('role', 'img');
    mark.setAttribute('aria-label', mark.title);
  } else {
    mark.removeAttribute('role');
    mark.removeAttribute('aria-label');
  }
}
watch(() => JSON.stringify(props.differing), () => {
  for (const mark of host.value?.querySelectorAll('.worksheet-header-derived') ?? []) {
    const variable = props.dataset.variables.find(({ id }) => id === mark.dataset.variableId);
    if (variable) showMark(mark, variable);
  }
}, { flush: 'post' });
function decorateHeaders(element) {
  clearHeaderMinis();
  const titleRow = element.querySelector('thead tr:first-child');
  if (!titleRow) return;
  props.dataset.variables.forEach((variable, index) => {
    const kind = distributionKind(variable);
    const cell = titleRow.querySelector('td[data-x="' + (index + 1) + '"]');
    if (!cell || variable.excluded) return;
    const name = document.createElement('span');
    name.className = 'worksheet-header-name';
    name.textContent = titleOf(variable);
    name.title = name.textContent;
    const wrapper = document.createElement('span');
    wrapper.className = 'worksheet-header-cell';
    // A long name has a line of its own, above the mini distribution and the sort button.
    const { stacked } = layoutOf(variable);
    wrapper.classList.toggle('is-stacked', stacked);
    const lineOf = () => {
      if (!stacked) return wrapper;
      const line = document.createElement('span');
      line.className = 'worksheet-header-line';
      wrapper.append(line);
      return line;
    };
    const top = lineOf();
    const below = lineOf();
    if (isComputed(variable)) {
      const mark = document.createElement('span');
      mark.className = 'worksheet-header-derived';
      mark.dataset.variableId = variable.id;
      showMark(mark, variable);
      top.append(mark);
    }
    top.append(name);
    if (kind) {
      const host = document.createElement('span');
      host.className = 'worksheet-header-mini';
      below.append(host);
      const state = shallowReactive({ distribution: LOADING });
      const label = variable.label || variable.name;
      const app = createApp({ render: () => h(ColumnMiniDistribution, { distribution: state.distribution, kind, locale: props.locale, label, variable }) });
      app.mount(host);
      const mini = { app, state, name: variable.name };
      headerMinis.push(mini);
      fillMini(mini);
    }
    below.append(sortButton(variable));
    cell.replaceChildren(wrapper);
  });
  updateHeaderOffset(element);
  headerObserver = new ResizeObserver(() => updateHeaderOffset(element));
  headerObserver.observe(titleRow);
}

// Sorting from the header: a small button after the name sorts the rows by the column, ascending first, then
// descending on the next press. The arrow stays on the sorted column until the rows change otherwise. A press
// on the rest of the header still selects the column.
const sortState = { variableId: null, direction: null };
let sorting = false;
function sortButton(variable) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'worksheet-header-sort';
  button.dataset.variableId = variable.id;
  // Jspreadsheet selects the column on mousedown in the header; the button only sorts.
  for (const type of ['mousedown', 'pointerdown', 'dblclick']) button.addEventListener(type, (event) => event.stopPropagation());
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const next = sortState.variableId === variable.id && sortState.direction === 'asc' ? 'desc' : 'asc';
    sortColumn(variable.id, next);
  });
  showSortState(button, variable);
  return button;
}
function showSortState(button, variable) {
  const direction = sortState.variableId === variable.id ? sortState.direction : null;
  const copy = menuCopy.value;
  button.innerHTML = iconHtml(direction === 'asc' ? 'sortAscending' : direction === 'desc' ? 'sortDescending' : 'sort');
  button.dataset.sort = direction ?? 'none';
  const next = direction === 'asc' ? copy.sortDescending : copy.sortAscending;
  button.setAttribute('aria-label', next + ': ' + titleOf(variable));
  button.title = next;
}
function refreshSortButtons() {
  for (const button of host.value?.querySelectorAll('.worksheet-header-sort') ?? []) {
    const variable = props.dataset.variables.find((item) => item.id === button.dataset.variableId);
    if (variable) showSortState(button, variable);
  }
}
function sortColumn(variableId, direction) {
  const column = props.dataset.variables.findIndex((variable) => variable.id === variableId);
  if (column < 0 || !worksheetInstance) return;
  sortState.variableId = variableId;
  sortState.direction = direction;
  sorting = true;
  rowWindow?.fill();
  worksheetInstance.orderBy(column + 1, direction === 'desc' ? 1 : 0);
  refreshSortButtons();
}
watch(() => props.dataset.revision, () => {
  for (const mini of headerMinis) fillMini(mini);
  // A change other than our own sort (an edit, undo, a new column) may break the order: drop the arrow.
  if (sorting) sorting = false;
  else if (sortState.variableId) { sortState.variableId = null; sortState.direction = null; refreshSortButtons(); }
});

watch([() => props.dataset.rows, () => props.dataset.revision], () => { if (!ownChange) syncToInstance(); }, { flush: 'post' });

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
      { title: inspectorCopy.value.open, onclick: () => emit('inspect-variable', variable.id) },
      { type: 'line' },
      { title: copy.insertColumnLeft, onclick: () => emit('insert-variable', { position }) },
      { title: copy.insertColumnRight, onclick: () => emit('insert-variable', { position: position + 1 }) },
      { type: 'line' },
      ...(isLive(variable) ? [
        { title: T.value('menu.edit'), onclick: () => emit('edit-transform', variable.id) },
        { title: T.value('menu.fix'), onclick: () => emit('fix-transform', variable.id) },
      ] : []),
      ...(['number', 'integer'].includes(variable.type) ? [
        { title: T.value('menu.number'), onclick: () => emit('transform-variable', variable.id, 'number') },
        { title: T.value('menu.cut'), onclick: () => emit('transform-variable', variable.id, 'cut') },
      ] : [{ title: T.value('menu.parse'), onclick: () => emit('transform-variable', variable.id, 'parse') }]),
      { title: T.value('menu.recode'), onclick: () => emit('transform-variable', variable.id, 'recode') },
      { title: T.value('menu.expression'), onclick: () => emit('transform-variable', variable.id, 'expression') },
      { title: T.value('menu.other'), onclick: () => emit('transform-variable', variable.id) },
      { type: 'line' },
      { title: copy.sortAscending, onclick: () => sortColumn(variable.id, 'asc') },
      { title: copy.sortDescending, onclick: () => sortColumn(variable.id, 'desc') },
      { type: 'line' },
      ...(isComputed(variable) ? [] : [['number', 'integer'].includes(variable.type)
        ? { title: copy.convertToText, onclick: () => emit('convert-variable', variable.id, 'text') }
        : { title: copy.convertToNumber, onclick: () => emit('convert-variable', variable.id, 'number') }]),
      // A numeric column can be analysed as numbers or as ordered categories; the values stay as they are.
      ...(['number', 'integer'].includes(variable.type) && ['continuous', 'ordinal'].includes(variable.role)
        ? [variable.role === 'ordinal'
          ? { title: copy.treatAsNumeric, onclick: () => emit('set-role', variable.id, 'continuous') }
          : { title: copy.treatAsOrdinal, onclick: () => emit('set-role', variable.id, 'ordinal') }]
        : []),
      { title: copy.excludeColumn, onclick: () => emit('exclude-variable', variable.id) },
      { title: copy.deleteColumn, disabled: props.dataset.variables.length <= 1, onclick: () => emit('delete-variable', variable.id) },
    );
  }
  if (y !== null && Number.isInteger(y) && y >= 0) {
    if (menu.length) menu.push({ type: 'line' });
    menu.push(
      { title: copy.insertRowAbove, onclick: () => insertBeside(instance, y, true) },
      { title: copy.insertRowBelow, onclick: () => insertBeside(instance, y, false) },
      { title: copy.deleteRows, disabled: props.dataset.rows.length <= 1, onclick: () => deleteSelectedRows(instance, y) },
    );
  }
  return menu.length ? menu : false;
}
// Search: cells whose shown text contains the query (case-insensitive) are highlighted, and the
// matches are listed in a dialog to jump to. Rows are not filtered (Jspreadsheet's own search
// filters rows, so it is off). Highlights stay until the search is cleared.
const SEARCH_LIST_LIMIT = 500;
const searchDraft = ref('');
const searchQuery = ref('');
const searchMatches = ref([]);
const searchTotal = ref(0);
const searchOpen = ref(false);
let highlightedCells = [];

function clearHighlights() {
  for (const cell of highlightedCells) cell.classList.remove('worksheet-search-hit');
  highlightedCells = [];
}
function highlightMatches() {
  clearHighlights();
  const query = searchQuery.value.toLocaleLowerCase();
  if (!query || !worksheetInstance) return [];
  rowWindow?.fill();
  const matches = [];
  props.dataset.rows.forEach((row, y) => {
    props.dataset.variables.forEach((variable, index) => {
      if (variable.excluded) return;
      const cell = worksheetInstance.getCellFromCoords(index + 1, y);
      const text = cell?.textContent ?? '';
      if (!text.toLocaleLowerCase().includes(query)) return;
      cell.classList.add('worksheet-search-hit');
      highlightedCells.push(cell);
      // One in a row that a filter under the headers hides cannot be gone to.
      if (isShown(worksheetInstance, y)) matches.push({ x: index + 1, y, row: y + 1, column: titleOf(variable), value: text });
    });
  });
  return matches;
}
function runSearch() {
  searchQuery.value = searchDraft.value.trim();
  if (!searchQuery.value) { clearSearch(); return; }
  const matches = highlightMatches();
  searchTotal.value = matches.length;
  searchMatches.value = matches.slice(0, SEARCH_LIST_LIMIT);
  searchOpen.value = true;
}
function clearSearch() {
  searchDraft.value = '';
  searchQuery.value = '';
  searchMatches.value = [];
  searchTotal.value = 0;
  searchOpen.value = false;
  clearHighlights();
}
function goToMatch({ x, y }) {
  searchOpen.value = false;
  selectAndScroll(x, y);
}
// Select a cell and scroll only the grid's own box to it (column details: a column or a value).
function selectAndScroll(x, y) {
  if (!worksheetInstance) return;
  rowWindow?.bringIn(y);
  worksheetInstance.updateSelectionFromCoords(x, y, x, y);
  // Scroll only the grid's own scroll box (scrollIntoView would also move the page and the pane).
  const cell = worksheetInstance.getCellFromCoords(x, y);
  const box = worksheetInstance.content;
  if (!cell || !box) return;
  const cellRect = cell.getBoundingClientRect();
  const boxRect = box.getBoundingClientRect();
  box.scrollTop += cellRect.top - boxRect.top - (box.clientHeight - cellRect.height) / 2;
  box.scrollLeft += cellRect.left - boxRect.left - (box.clientWidth - cellRect.width) / 2;
}
// Edits and remounts replace or change cells: highlight again (without reopening the list).
watch(() => props.dataset.revision, async () => {
  if (!searchQuery.value) return;
  await nextTick();
  highlightMatches();
});

function insertBeside(instance, y, above) {
  if (canInsertBeside(instance, y)) {
    instance.insertRow(1, y, above);
    syncFromInstance(instance);
    return;
  }
  // Long data: the row goes into the dataset, and the grid is drawn again from it (as after Undo).
  if (writingRowIds || !isCurrent()) return;
  rowWindow?.fill();
  const cells = instance.getData();
  cells.splice(above ? y : y + 1, 0, [crypto.randomUUID(), ...plainVariables().map(() => '')]);
  emit('change', mergeWorksheetRows(cells, plainVariables(), plainRows()));
}

function deleteSelectedRows(instance, fallbackRow) {
  const [, y1, , y2] = instance.getSelection?.() || [];
  const from = Number.isInteger(y1) ? Math.min(y1, y2) : fallbackRow;
  const to = Number.isInteger(y1) ? Math.max(y1, y2) : fallbackRow;
  // Rows between them that a filter hides are not selected.
  const chosen = [];
  for (let y = from; y <= to; y += 1) if (isShown(instance, y)) chosen.push(y);
  if (!chosen.length || chosen.length >= props.dataset.rows.length) return;
  writingRowIds = true;
  deletingRows = true;
  try {
    // From the last run of neighbours to the first, so that the places stay right.
    while (chosen.length) {
      const last = chosen.pop();
      let first = last;
      while (chosen.at(-1) === first - 1) first = chosen.pop();
      instance.deleteRow(first, last - first + 1);
    }
  } finally { writingRowIds = false; deletingRows = false; }
  syncFromInstance(instance);
}
let deletingRows = false;

function dropWindow() { rowWindow?.destroy(); rowWindow = null; }
async function mountGrid({ keepPlace = false } = {}) {
  const element = host.value;
  if (!element) return;
  const request = ++mountVersion;
  if (!jspreadsheetPromise) jspreadsheetPromise = import('jspreadsheet-ce');
  let library;
  // The app says that a part is missing (useWorkSession.js); the next change of the columns tries again.
  try { library = await jspreadsheetPromise; } catch { jspreadsheetPromise = null; return; }
  if (request !== mountVersion || !element.isConnected) return;
  jspreadsheet = library.default || library;
  const place = keepPlace && worksheetInstance?.content ? [worksheetInstance.content.scrollLeft, worksheetInstance.content.scrollTop] : null;
  clearHeaderMinis();
  dropWindow();
  if (workbook) jspreadsheet.destroy(element);
  const config = configData();
  const large = config.data.length > WINDOW_FROM;
  const rest = large ? config.data.splice(FIRST_ROWS) : [];
  jspreadsheet.setDictionary(jspreadsheetDictionaries[props.locale] || jspreadsheetDictionaries.en);
  worksheetInstance = null;
  // No Jspreadsheet toolbar (fonts, borders, its own undo): Studio's toolbar above holds the search.
  workbook = jspreadsheet(element, {
    contextMenu,
    // Text that begins with "=" is text: as a formula it would show another value than the data hold.
    parseFormulas: false,
    onchange: queueSync,
    oninsertrow: queueSync,
    ondeleterow: queueSync,
    // The Delete key takes the selected rows as neighbours, also those a filter hides between them.
    onbeforedeleterow(instance) {
      if (deletingRows || !instance.results) return true;
      const [, y] = instance.getSelection?.() || [];
      queueMicrotask(() => deleteSelectedRows(instance, y));
      return false;
    },
    onmoverow: queueSync,
    onsort: queueSync,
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
      if (worksheetInstance) watchFilter(worksheetInstance);
      mountedVersion = request;
      // Undo is the app's (useUndoHistory): the grid's own would take back another step.
      if (worksheetInstance) {
        Object.assign(worksheetInstance, { ignoreHistory: true, history: [], historyIndex: -1 });
        readLongData(worksheetInstance);
      }
      if (worksheetInstance?.hideColumn) {
        worksheetInstance.hideColumn(0);
        props.dataset.variables.forEach((variable, index) => { if (variable.excluded) worksheetInstance.hideColumn(index + 1); });
      }
      decorateHeaders(element);
      if (large && worksheetInstance) rowWindow = windowWorksheet(worksheetInstance, rest, { onFilled: () => { showFilteredRows(); if (searchQuery.value) highlightMatches(); } });
      showFilteredRows();
      if (searchQuery.value && !large) highlightMatches();
      // Only now is there a grid to scroll: the library calls this after it has returned.
      if (place && worksheetInstance?.content) [worksheetInstance.content.scrollLeft, worksheetInstance.content.scrollTop] = place;
      if (revealOnMount) { const id = revealOnMount; revealOnMount = null; revealCell(id); }
      const { id, count } = rowsAsked;
      rowsAsked = { id: null, count: 0 };
      if (id === props.dataset.id && worksheetInstance) for (let i = 0; i < count; i += 1) insertRow();
    },
    onselection(instance, x1, y1, x2, y2) {
      if (byKeyboard) rowWindow?.follow(Number(instance.selectedCell[3]));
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
      tableOverflow: true,
      tableHeight: 'calc(100vh - 300px)',
      columnDrag: true,
      // The library takes the place of a dragged row from the rows in the page, which are not all of large data.
      rowDrag: !large,
      allowInsertRow: true,
      // Enter in the last row adds none: an empty row would count as a row of the data.
      allowManualInsertRow: false,
      allowDeleteRow: true,
      allowInsertColumn: false,
      allowManualInsertColumn: false,
      allowDeleteColumn: false,
      allowRenameColumn: false,
      editable: true,
      secureFormulas: false,
    }],
  });
}

// Jspreadsheet ends an edit when the grid scrolls (its lists and calendars would stay behind). A text box stands in its
// cell and moves with it: opening one at the edge of the grid scrolls by a pixel, and the first character was lost.
function onGridScroll(event) {
  if (worksheetInstance?.edition && host.value.querySelector('td.editor > input, td.editor > textarea')) event.stopPropagation();
}

// Large data: a press on the headers sorts, filters or selects a whole column, which needs all rows.
function onGridPress(event) { if (event.target.closest?.('thead')) rowWindow?.fill(); }
let byKeyboard = false;
function onKeyDown(event) {
  if (!rowWindow || !/^(Arrow|Page|Home|End|Enter|Tab)/.test(event.key)) return;
  if (event.ctrlKey || event.metaKey) rowWindow.fill();
  byKeyboard = true;
  setTimeout(() => { byKeyboard = false; }, 0);
}
onMounted(() => { document.addEventListener('keydown', onKeyDown, true); mountGrid(); });
// Remount when the columns or their definitions change (missing codes change how cells are marked).
watch(() => props.dataset.id + '::' + props.dataset.variables.map((v) => [v.name, titleOf(v), v.type, v.role, v.excluded ? 1 : 0,
  isComputed(v) ? 1 : 0, JSON.stringify(v.missingCodes || []), JSON.stringify(v.missingRange || null)].join(':')).join('|') + '::' + props.locale, () => mountGrid());
onBeforeUnmount(() => {
  mountVersion += 1;
  document.removeEventListener('keydown', onKeyDown, true);
  dropWindow();
  clearHeaderMinis();
  if (workbook && host.value && jspreadsheet) {
    jspreadsheet.destroy(host.value);
    workbook = null;
    worksheetInstance = null;
  }
});

// A row asked for before the grid stands (the app has just started, or the grid is drawn again) is added once it does.
let rowsAsked = { id: null, count: 0 };
function insertRow() {
  if (!worksheetInstance) {
    const { id } = props.dataset;
    rowsAsked = { id, count: (rowsAsked.id === id ? rowsAsked.count : 0) + 1 };
    return;
  }
  rowWindow?.fill();
  worksheetInstance.insertRow();
  // Jspreadsheet CE may dispatch oninsertrow before getData() reflects the
  // inserted row. Synchronize once more after the public method returns.
  syncFromInstance(worksheetInstance);
}

/**
 * Show a column (its first row) or one of its cells: select it and scroll the grid to it when it is out of
 * view. Grid column = data column + 1 (column 0 holds the hidden row ids).
 */
function revealCell(variableId, rowId = null) {
  const column = props.dataset.variables.findIndex((variable) => variable.id === variableId);
  if (column < 0) return;
  const row = rowId === null ? 0 : props.dataset.rows.findIndex((item) => item.__rowId === rowId);
  if (row < 0) return;
  selectAndScroll(column + 1, row);
}
// A column just added is shown as soon as the grid is drawn again for it.
let revealOnMount = null;
function revealNext(variableId) { revealOnMount = variableId; }

// The rows the row filter leaves out are greyed; the row number says why.
const keptRows = computed(() => {
  if (!props.dataset.rowFilter?.expression?.trim()) return null;
  try { return new Set(buildAnalysisDataset(props.dataset).dataset.rows.map((row) => row.__rowId)); } catch { return null; /* the filter bar tells the error */ }
});
let outRows = [];
function showFilteredRows() {
  for (const { row, number } of outRows) { row.classList.remove('worksheet-row-out'); number?.removeAttribute('title'); }
  outRows = [];
  if (!worksheetInstance || !keptRows.value) return;
  const title = (rowFilterMessages[props.locale] || rowFilterMessages.en).leftOut;
  props.dataset.rows.forEach((item, index) => {
    if (keptRows.value.has(item.__rowId)) return;
    const row = worksheetInstance.rows[index]?.element;
    if (!row) return;
    const number = row.querySelector('td');
    row.classList.add('worksheet-row-out');
    if (number) number.title = title;
    outRows.push({ row, number });
  });
}
watch([keptRows, () => props.dataset.revision], showFilteredRows, { flush: 'post' });

// Rows chosen on a chart (brush): their row is marked; the first is scrolled into view. An empty list clears them.
let markedRows = [];
function markRows(rowIds) {
  for (const row of markedRows) row.classList.remove('worksheet-row-marked');
  markedRows = [];
  if (!worksheetInstance || !rowIds?.length) return;
  rowWindow?.fill();
  const wanted = new Set(rowIds);
  let first = null;
  props.dataset.rows.forEach((row, index) => {
    if (!wanted.has(row.__rowId)) return;
    const tr = worksheetInstance.getCellFromCoords(1, index)?.closest('tr');
    if (!tr) return;
    tr.classList.add('worksheet-row-marked');
    markedRows.push(tr);
    if (first === null) first = index;
  });
  if (first !== null) {
    rowWindow?.bringIn(first);
    const cell = worksheetInstance.getCellFromCoords(1, first);
    const box = worksheetInstance.content;
    if (cell && box) box.scrollTop += cell.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 3;
  }
}

defineExpose({ insertRow, revealCell, revealNext, markRows });
</script>

<template>
  <div class="worksheet-shell">
    <form class="worksheet-toolbar" role="search" :aria-label="menuCopy.searchLabel" @submit.prevent="runSearch">
      <input v-model="searchDraft" class="worksheet-search-input" type="search" :aria-label="menuCopy.searchLabel" :placeholder="menuCopy.searchPlaceholder" autocomplete="off" @keydown.esc="searchQuery ? clearSearch() : null">
      <button type="submit" class="worksheet-search-button secondary-button">{{ menuCopy.searchButton }}</button>
      <button v-if="searchQuery || searchDraft" type="button" class="worksheet-search-clear text-button" :aria-label="menuCopy.searchClear" :title="menuCopy.searchClear" @click="clearSearch"><AppIcon name="close" /></button>
    </form>
    <div v-if="viewOnly" class="worksheet-view-only" role="status">
      <p>{{ reshapeText(locale)('viewOnly', { n: viewOnly.shown.toLocaleString(locale), total: viewOnly.total.toLocaleString(locale), filter: (rowFilterMessages[locale] || rowFilterMessages.en).title }) }}</p>
      <button type="button" class="secondary-button" @click="showAllRows">{{ reshapeText(locale)('showAllRows') }}</button>
    </div>
    <div ref="host" class="worksheet-host" role="region" :aria-label="worksheetRegionLabel" @scroll.capture="onGridScroll" @pointerdown.capture="onGridPress"></div>
    <WorksheetSearchDialog :open="searchOpen" :query="searchQuery" :matches="searchMatches" :total="searchTotal" :locale="locale" @go="goToMatch" @close="searchOpen = false" />
  </div>
</template>