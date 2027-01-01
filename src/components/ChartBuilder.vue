<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, shallowRef, toRaw, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { exampleCard } from '../data/example-cards.js';
import AnalysisPresetButton from './AnalysisPresetButton.vue';
import PlotChart from './PlotChart.vue';
import ResultLanguageToggle from './ResultLanguageToggle.vue';
import { chartBuilderSpec, HORIZONTAL_KINDS } from '../charts/chart-builder.js';
import { chartData, chartDataTable, sharedExtent } from '../charts/chart-data.js';
import { columnFor, columnListFor, nameColumnFor, isGrouping } from '../charts/chart-columns.js';
import { CHART_KIND_AXES, CHART_KIND_FIELDS, CHART_KINDS } from '../charts/chart-kinds.js';
import { groupLevels, rawGroups } from '../charts/chart-values.js';
import { buildAnalysisDataset } from '../services/data-definitions.js';
import { looksLikeDates } from '../services/transforms/dates.js';
import ConsortForm from './ConsortForm.vue';
import ColumnListPicker from './ColumnListPicker.vue';
import ChartColumnField from './ChartColumnField.vue';
import SettingTip from './SettingTip.vue';
import FigureTip from './FigureTip.vue';
import ChartOptionsPanel from './ChartOptionsPanel.vue';
import ChartTypeBrowser from './ChartTypeBrowser.vue';
import { CHART_TYPE_LABELS } from '../charts/chart-types.js';
import { normalizeChartOptions } from '../charts/chart-options.js';
import { readChartColors } from '../charts/theme-colors.js';
import { chartOptionMessages, chartTypeMessages, sampleDataMessages } from '../i18n/app-copy.js';
import { chartKindText } from '../i18n/chart-kinds.js';
import { chartExampleLabel, chartExamplesFor, TOOL_SETTINGS } from '../data/chart-examples.js';
import { chartTarget, equalsCondition, targetFilters } from '../charts/chart-targets.js';
import { usePointNote } from '../composables/usePointDrawing.js';
import { notify } from '../composables/useNotifications.js';
import { nextPaint } from '../services/page-turns.js';
import DrawingNote from './DrawingNote.vue';
import { MAX_REPORT_FIGURE_CHARS, serializeChartSvg } from '../services/chart-export.js';
import { RESULT_TABLE_LOCALES } from '../i18n/result-tables.js';
import { reportItemText } from '../i18n/report-items.js';
import { keepTabSetting, tabSetting } from '../services/tab-settings.js';
import { CHART_OPTIONS_KEY as OPTIONS_STORAGE_KEY } from '../composables/useCentreSettings.js';

// select-rows: row ids to mark in the worksheet; reveal-row: a row to show there; row-filter: the new row filter.
// report: the chart as an item for reports (services/report-items.js).
// request-done: the figure asked for (`request`) is shown. load-example: (example, the settings of its type now).
const emit = defineEmits(['select-rows', 'reveal-row', 'row-filter', 'request-done', 'load-example', 'view', 'report']);
const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // Whether the type picker shows in the centre heading (not while the analysis picker takes its place).
  typePicker: { type: Boolean, default: true },
  // A figure of a result to open here: { kind, x, y, group (column ids), options }; an example also has `tool`
  // (data/chart-examples.js), and all its options.
  request: { type: Object, default: null },
  exampleBusy: { type: Boolean, default: false },
});
const chartType = ref('histogram');
const xVariableId = ref('');
const yVariableId = ref('');
const groupVariableId = ref('');
// The settings (charts/chart-options.js), kept for each chart type and remembered in this browser; each tab keeps its own while it is open.
function readSavedOptions() {
  try {
    const saved = tabSetting(OPTIONS_STORAGE_KEY, () => JSON.parse(localStorage.getItem(OPTIONS_STORAGE_KEY) || '{}'));
    return Object.fromEntries(Object.entries(saved).map(([kind, values]) => [kind, normalizeChartOptions(values)]));
  } catch { return {}; }
}
const optionsByKind = ref(readSavedOptions());
const options = computed({
  get: () => optionsByKind.value[chartType.value] ?? normalizeChartOptions({}),
  set: (values) => { optionsByKind.value = { ...optionsByKind.value, [chartType.value]: normalizeChartOptions(values) }; },
});
watch(optionsByKind, (values) => {
  keepTabSetting(OPTIONS_STORAGE_KEY, values);
  try { localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(values)); } catch { /* a preference only */ }
});
const positiveLevel = ref(TOOL_SETTINGS.positiveLevel);
const rocDirection = ref(TOOL_SETTINGS.rocDirection);
const acfType = ref(TOOL_SETTINGS.acfType);
const naAction = ref(TOOL_SETTINGS.naAction);
const lagMax = ref(TOOL_SETTINGS.lagMax);
watch(() => props.request, (request) => {
  if (!request) return;
  chartType.value = request.kind;
  [xVariableId.value, yVariableId.value, groupVariableId.value] = [request.x, request.y, request.group];
  options.value = { ...options.value, facetBy: '', ...request.options };
  if (request.tool) {
    ({ positiveLevel: positiveLevel.value, rocDirection: rocDirection.value, acfType: acfType.value, naAction: naAction.value, lagMax: lagMax.value } = request.tool);
  }
  emit('request-done');
}, { immediate: true });
// What is chosen here, as a request that opens the same chart again (after a reload).
watch(() => ({
  kind: chartType.value, x: xVariableId.value, y: yVariableId.value, group: groupVariableId.value, options: { facetBy: options.value.facetBy },
  tool: { positiveLevel: positiveLevel.value, rocDirection: rocDirection.value, acfType: acfType.value, naAction: naAction.value, lagMax: lagMax.value },
}), (view) => emit('view', view), { immediate: true });
const chartError = ref('');
const chartStatus = ref('idle');
const chartPayload = shallowRef(null);
const chartTitle = ref('');
let computeVersion = 0;

const t = computed(() => createTranslator(props.locale));
// The chart's own texts (title, axis names, "Count", its summary) follow the result language (§29); the settings,
// hints and errors stay in the UI language.
const resultLanguage = inject('resultLanguage', null);
const resultLocale = computed(() => resultLanguage?.resultLocale.value ?? props.locale);
const rt = computed(() => createTranslator(resultLocale.value));
const resultTypeCopy = computed(() => chartTypeMessages[resultLocale.value] || chartTypeMessages.en);
const resultTypeLabel = (kind) => (CHART_TYPE_LABELS[kind] ? rt.value(CHART_TYPE_LABELS[kind]) : resultTypeCopy.value['label.' + kind] || kind);
// "Load example": those of the chosen type (App.vue loads them, as the analyses' examples).
const exampleCopy = computed(() => sampleDataMessages[props.locale] || sampleDataMessages.en);
const examples = computed(() => chartExamplesFor(chartType.value).map((preset) => {
  const label = chartExampleLabel(preset, t.value, props.locale);
  return { preset, label, card: exampleCard(preset, label, props.locale) };
}));
const typeCopy = computed(() => chartTypeMessages[props.locale] || chartTypeMessages.en);
const typeLabel = (kind, locale = props.locale) => (CHART_TYPE_LABELS[kind] ? createTranslator(locale)(CHART_TYPE_LABELS[kind]) : (chartTypeMessages[locale] ?? chartTypeMessages.en)['label.' + kind] ?? kind);
// The rows a chart is drawn from: missing codes and ranges are missing here as in the analyses. The row filter is not used
// (docs/UI_SPECIFICATION.ja.md §26); a note says so while there is one.
const chartRows = computed(() => buildAnalysisDataset({ ...props.dataset, rowFilter: null }).dataset.rows);
const unfilteredNote = computed(() => (props.dataset.rowFilter?.expression?.trim() && !CHART_KINDS[chartType.value]?.manual ? chartKindText(props.locale)('text.filterUnused', { n: chartRows.value.length }) : ''));
const numericVariables = computed(() => props.dataset.variables.filter((v) => ['number', 'integer'].includes(v.type) && v.role === 'continuous'));
const categoricalVariables = computed(() => props.dataset.variables.filter((v) => v.role !== 'id' && (['nominal', 'ordinal'].includes(v.role) || ['factor', 'text'].includes(v.type))));
const barVariables = computed(() => categoricalVariables.value.length ? categoricalVariables.value : props.dataset.variables.filter((v) => v.role !== 'id'));
const xVariable = computed(() => props.dataset.variables.find((v) => v.id === xVariableId.value));
const yVariable = computed(() => props.dataset.variables.find((v) => v.id === yVariableId.value));
const groupVariable = computed(() => props.dataset.variables.find((v) => v.id === groupVariableId.value));
// The theme's colours for the palette's swatches, read again when the theme changes (data-theme on <html>).
const themeColors = ref(typeof document !== 'undefined' ? readChartColors() : {});
let themeObserver;
onMounted(() => {
  themeObserver = new MutationObserver(() => { themeColors.value = readChartColors(); });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
});
onBeforeUnmount(() => themeObserver?.disconnect());
// The chart types that compare groups in one chart (the "Group comparison" column).
const GROUP_KINDS = ['box', 'scatter', 'line', 'histogram', 'bar', 'summary', 'density', 'ecdf', 'qq'];
// A horizontal bar, box or summary chart: the values run along the horizontal axis (charts/chart-orientation.js).
const horizontal = computed(() => HORIZONTAL_KINDS.includes(chartType.value) && options.value.orientation === 'horizontal');
// The columns of the types in charts/chart-kinds.js: what each takes, and those that may be left out.
const slots = computed(() => CHART_KINDS[chartType.value]?.slots ?? null);
const usesGroup = computed(() => (slots.value ? Boolean(slots.value.group) : GROUP_KINDS.includes(chartType.value)));
// Columns of dates; all of them where none looks like one, so that the way they are written can still be chosen.
const dateVariables = computed(() => props.dataset.variables.filter(({ name }) => looksLikeDates(chartRows.value.map((row) => row[name]))));
const timeVariables = computed(() => (dateVariables.value.length ? dateVariables.value : props.dataset.variables));
const slotColumns = (slot) => ({ numeric: numericVariables.value, category: categoricalVariables.value, any: props.dataset.variables.filter((v) => v.role !== 'id'), time: timeVariables.value })[slot.kind];
// For the type picker: what the data has.
const columnCounts = computed(() => ({ numeric: numericVariables.value.length, category: categoricalVariables.value.length, any: slotColumns({ kind: 'any' }).length, time: dateVariables.value.length }));
const namesPoints = computed(() => ['scatter', 'bubble'].includes(chartType.value));
const labelVariable = computed(() => props.dataset.variables.find((v) => v.id === (namesPoints.value ? options.value.pointNames : options.value.labelBy)));
function chooseType(kind) {
  chartType.value = kind;
  if (!slots.value) return;
  fillSlots();
  // The size of the bubbles: a third numeric column.
  if (kind === 'bubble' && !sizeVariable.value) options.value = { ...options.value, sizeBy: numericVariables.value.find(({ id }) => ![xVariableId.value, yVariableId.value].includes(id))?.id ?? '' };
  // The names of the rows, where the type writes them and none are chosen.
  if (!options.value.labelBy && CHART_KINDS[kind].fields.some(({ key }) => key === 'labelBy')) options.value = { ...options.value, labelBy: nameColumnFor(props.dataset.variables, chartRows.value)?.id ?? '' };
}
const columnVariables = computed(() => (slots.value?.columns ? options.value.columns.map((id) => listColumns.value.find((v) => v.id === id)).filter(Boolean) : []));
// Those the list of columns offers: not the column of the groups.
const listColumns = computed(() => (slots.value?.columns ? slotColumns(slots.value.columns).filter(({ id }) => !slots.value.group || id !== groupVariableId.value) : []));
const setColumns = (columns) => { options.value = { ...options.value, columns }; };
const slotRefs = { x: xVariableId, y: yVariableId, group: groupVariableId };
/** The columns a type starts with (charts/chart-columns.js). One that may be left out starts empty unless its name fits. */
function fillSlots(kept = new Set()) {
  const used = new Set([...kept].filter((name) => name !== 'columns').map((name) => slotRefs[name].value).filter(Boolean));
  for (const [name, slot] of Object.entries(slots.value)) {
    if (kept.has(name)) continue;
    if (name === 'columns') {
      const columns = columnListFor(slot, slotColumns(slot), { rows: chartRows.value, used, current: options.value.columns });
      // Only a real change: the chart is computed after each one, and comes back here while a column is missing.
      if (columns.join('|') !== options.value.columns.join('|')) setColumns(columns);
      continue;
    }
    const id = columnFor(slot, slotColumns(slot), { rows: chartRows.value, used, current: slotRefs[name].value })?.id ?? '';
    slotRefs[name].value = id;
    if (id) used.add(id);
  }
}
const optionContext = computed(() => ({
  kind: chartType.value,
  hasGroup: (Boolean(groupVariable.value) && usesGroup.value) || Boolean(CHART_KINDS[chartType.value]?.colours),
  groupChosen: Boolean(groupVariable.value),
  yChosen: Boolean(yVariable.value),
  plain: Boolean(CHART_KINDS[chartType.value]?.plain),
  turns: Boolean(CHART_KINDS[chartType.value]?.turns),
  manual: Boolean(CHART_KINDS[chartType.value]?.manual),
  named: Boolean(CHART_KINDS[chartType.value]?.named),
  columnNames: columnVariables.value.map((v) => v.label || v.name),
  columnLevels: chartType.value === 'venn' ? columnVariables.value.map((v) => groupLevels(v, chartRows.value)) : [],
  groupLevels: slots.value && groupVariable.value ? groupLevels(groupVariable.value, chartRows.value) : [],
  numericX: CHART_KIND_AXES[chartType.value]?.x ?? (horizontal.value || !['bar', 'box', 'summary'].includes(chartType.value)),
  numericY: CHART_KIND_AXES[chartType.value]?.y ?? !horizontal.value,
  numericColumns: numericVariables.value.map((v) => ({ id: v.id, label: v.label || v.name })),
  categoryColumns: categoricalVariables.value.map((v) => ({ id: v.id, label: v.label || v.name })),
  colors: themeColors.value,
}));
// The columns chosen in the settings that set the points' size and colour (scatter plot).
const sizeVariable = computed(() => (['scatter', 'scatter3d', 'bubble'].includes(chartType.value) ? numericVariables.value.find((v) => v.id === options.value.sizeBy) : undefined));
// The column the chart is split into panels by (one chart per value, in the column's order).
const facetVariable = computed(() => categoricalVariables.value.find((v) => v.id === options.value.facetBy));
const chartPanels = shallowRef([]);
// Points chosen by dragging a rectangle over a scatter or line chart (their rows are marked in the worksheet).
const pointNote = usePointNote();
const BRUSH_KINDS = ['scatter', 'line'];
const brushable = computed(() => BRUSH_KINDS.includes(chartType.value));
const brushedCount = ref(null);
function onBrush(payload, range) {
  if (!range || !payload?.layers?.valid) { clearBrush(); return; }
  const inside = (value, [from, to]) => Number.isFinite(value) && value >= from && value <= to;
  const ids = payload.layers.valid
    .filter((row) => inside(Number(row[payload.xField]), range.x) && inside(Number(row[payload.yField]), range.y))
    .map((row) => row.__rowId);
  markRows(ids, 'brush');
}
// How many rows are marked, and whether by the brush (points) or the right-click menu (rows).
const markedBy = ref('brush');
function markRows(ids, by) {
  brushedCount.value = ids.length;
  markedBy.value = by;
  emit('select-rows', ids);
}
function clearBrush() {
  if (brushedCount.value === null) return;
  brushedCount.value = null;
  emit('select-rows', []);
}
// The right-click menu on a bar, box, cell or point (charts/chart-targets.js): mark or show its rows, or use its
// condition in the row filter (added to the filter there is; the change history undoes it).
const optionCopy = computed(() => chartOptionMessages[props.locale] || chartOptionMessages.en);
const CONTEXT_KINDS = ['scatter', 'line', 'bar', 'summary', 'histogram', 'box'];
const contextMenuOn = computed(() => CONTEXT_KINDS.includes(chartType.value));
function contextMenuFor(payload) {
  return (datum) => {
    const target = chartTarget(payload, datum);
    if (!target?.rowIds.length) return null;
    const copy = optionCopy.value;
    // Only conditions that choose the very rows the element stands for.
    const { keep, drop } = targetFilters(target, { ...props.dataset, rows: chartRows.value });
    const filterWith = (condition) => () => {
      const current = props.dataset.rowFilter?.expression?.trim();
      const expression = current ? `(${current}) & ${condition}` : condition;
      emit('row-filter', expression);
      notify(copy.filterApplied.replace('{expression}', expression), { tone: 'success' });
    };
    return [
      target.single
        ? { id: 'reveal', label: copy['context.reveal'], run: () => { markRows(target.rowIds, 'menu'); emit('reveal-row', { variableId: (xVariable.value ?? yVariable.value)?.id, rowId: target.rowIds[0] }); } }
        : { id: 'mark', label: copy['context.mark'].replace('{n}', target.rowIds.length), run: () => markRows(target.rowIds, 'menu') },
      ...(keep ? [{ id: 'keep', label: copy['context.keep'], run: filterWith(keep) }] : []),
      ...(drop ? [{ id: 'drop', label: copy['context.drop'], run: filterWith(drop) }] : []),
      ...(brushedCount.value !== null ? [{ id: 'clear', label: copy['context.clear'], run: clearBrush }] : []),
    ];
  };
}
// The chart and its column choices stay in view while the settings beside (or, on a narrow screen, below) them
// scroll — one scroll, the page's or the centre pane's —, when they fit there: within 90 % of the scrolling area,
// 65 % on a narrow screen (room is left for the settings). On a narrow screen the chart is lower.
const NARROW = '(max-width: 900px)';
const figureElement = ref(null);
const stickyFigure = ref(false);
const stickyTop = ref(8);
const narrowScreen = ref(typeof window !== 'undefined' && window.matchMedia?.(NARROW).matches);
const chartHeight = computed(() => (narrowScreen.value ? Math.round(Math.min(330, Math.max(200, window.innerHeight * 0.3))) : 330));
function scrollingParent(element) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
}
function updateSticky() {
  const element = figureElement.value;
  if (!element) return;
  narrowScreen.value = window.matchMedia(NARROW).matches;
  const parent = scrollingParent(element);
  // Below the header fixed (or stuck) at the top of what scrolls: the pane's heading, or the page's bar.
  const headers = parent ? parent.querySelectorAll('.analysis-top-nav') : document.querySelectorAll('.topbar');
  const header = [...headers].find((bar) => ['fixed', 'sticky'].includes(getComputedStyle(bar).position) && bar.getClientRects().length)?.offsetHeight ?? 0;
  const room = (parent ? parent.clientHeight : window.innerHeight) - header;
  // Right below the page's header (the figure has its own top padding there), or a little below the pane's.
  stickyTop.value = parent ? header + 8 : header;
  stickyFigure.value = element.offsetHeight <= room * (narrowScreen.value ? 0.65 : 0.9);
}
let figureObserver;
onMounted(() => {
  figureObserver = new ResizeObserver(updateSticky);
  if (figureElement.value) figureObserver.observe(figureElement.value);
  // The pane's heading takes one or two lines.
  const heading = figureElement.value?.closest('.centre-pane')?.querySelector('.analysis-top-nav');
  if (heading) figureObserver.observe(heading);
  window.addEventListener('resize', updateSticky);
});
onBeforeUnmount(() => {
  figureObserver?.disconnect();
  window.removeEventListener('resize', updateSticky);
});
// The saved image's size and PNG resolution (settings "imageWidth", "imageHeight", "imageResolution").
const exportSize = computed(() => ({ width: options.value.imageWidth, height: options.value.imageHeight, scale: Number(options.value.imageResolution) }));
const panelColumns = computed(() => (options.value.facetColumns === 'auto' ? Math.min(Math.max(chartPanels.value.length, 1), 2) : Number(options.value.facetColumns)));
const colorVariable = computed(() => (['scatter', 'bubble'].includes(chartType.value) ? numericVariables.value.find((v) => v.id === options.value.colorBy) : undefined));
const responseLevels = computed(() => {
  if (!xVariable.value || chartType.value !== 'roc') return [];
  return [...new Set(chartRows.value.map((row) => row[xVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String))].sort();
});

/** After the data changed (or a saved chart was opened): only columns that are gone are chosen again. */
function initializeSlots() {
  const fitting = Object.entries(slots.value).filter(([name, slot]) => {
    if (name === 'columns') return columnVariables.value.length === options.value.columns.length;
    return (slot.optional && !slotRefs[name].value) || slotColumns(slot).some((v) => v.id === slotRefs[name].value);
  }).map(([name]) => name);
  if (fitting.length < Object.keys(slots.value).length) fillSlots(new Set(fitting));
}
// The columns the chart is drawn from. When one of them can no longer be used, the chart is another one: that is said.
const drawnFrom = () => [
  ...(!slots.value || slots.value.x ? [xVariable.value] : []),
  ...(slots.value ? (slots.value.y ? [yVariable.value] : []) : ['scatter', 'line', 'box', 'roc', 'ccf', 'summary'].includes(chartType.value) || (chartType.value === 'bar' && options.value.barValue !== 'count') ? [yVariable.value] : []),
  ...(usesGroup.value ? [groupVariable.value] : []), ...columnVariables.value, sizeVariable.value, colorVariable.value, facetVariable.value,
].filter(Boolean);
let drawn = { kind: '', dataset: '', columns: [] };
function initializeVariables() {
  chooseMissing();
  const now = drawnFrom();
  const gone = drawn.kind !== chartType.value || drawn.dataset !== props.dataset.id ? [] : drawn.columns.filter(({ id, type, role }) => {
    const variable = props.dataset.variables.find((v) => v.id === id);
    return !now.some((v) => v.id === id) && (!variable || variable.type !== type || variable.role !== role);
  });
  if (gone.length) notify(chartKindText(props.locale)('text.columnsChanged', { names: gone.map(({ label, name }) => label || name).join(', ') }), { tone: 'warning' });
  drawn = { kind: chartType.value, dataset: props.dataset.id, columns: now.map(({ id, name, label, type, role }) => ({ id, name, label, type, role })) };
}
function chooseMissing() {
  if (slots.value) { initializeSlots(); return; }
  const allowedX = ['bar', 'summary'].includes(chartType.value) ? barVariables.value : ['roc', 'box'].includes(chartType.value) ? categoricalVariables.value : numericVariables.value;
  // A box plot's X column (its categories) is optional: none by default.
  if (!allowedX.some((v) => v.id === xVariableId.value) && !(chartType.value === 'box' && xVariableId.value === '')) {
    xVariableId.value = chartType.value === 'box' ? '' : (['bar', 'summary'].includes(chartType.value) && allowedX.find((v) => isGrouping(v, chartRows.value))?.id) || allowedX[0]?.id || '';
  }
  if (!yVariableId.value || !numericVariables.value.some((v) => v.id === yVariableId.value)) {
    yVariableId.value = numericVariables.value[1]?.id || numericVariables.value[0]?.id || '';
  }
  if (chartType.value === 'roc' && responseLevels.value.length && !responseLevels.value.includes(positiveLevel.value)) {
    positiveLevel.value = responseLevels.value[responseLevels.value.length - 1];
  }
  if (groupVariableId.value && !categoricalVariables.value.some((v) => v.id === groupVariableId.value)) {
    groupVariableId.value = '';
  }
}

function validRows() {
  // Plot builders consume at most X, Y and grouping variables. Copying every
  // column for every row made chart updates scale with the full dataset width,
  // even when a histogram only needs one column.
  const names = [...new Set([
    xVariable.value?.name,
    yVariable.value?.name,
    groupVariable.value?.name,
    sizeVariable.value?.name,
    colorVariable.value?.name,
    facetVariable.value?.name,
    slots.value || chartType.value === 'scatter' ? labelVariable.value?.name : null,
    ...columnVariables.value.map((v) => v.name),
  ].filter(Boolean))];
  return toRaw(chartRows.value).map((kept) => {
    const row = toRaw(kept);
    // The row id: points chosen on the chart are shown in the worksheet (brush).
    const item = { __rowId: row.__rowId };
    for (const name of names) {
      const value = row[name];
      item[name] = value === '' ? null : value;
    }
    return item;
  });
}

// Points outside the axis ranges are not drawn (charts/axis-range.js): how many, by panel ('' without panels), known once
// the chart is drawn.
const outsideCounts = ref({});
function countingSpec(payload, settings, key) {
  return (Plot, context) => {
    const spec = chartBuilderSpec(Plot, context, { ...payload, options: settings });
    if ((outsideCounts.value[key] ?? 0) !== spec.outside) outsideCounts.value = { ...outsideCounts.value, [key]: spec.outside };
    return spec;
  };
}
/** What stands with a chart: its own summary, and the points left out. */
const summaryOf = (payload, key) => [payload?.summary, outsideCounts.value[key] ? chartKindText(props.locale)('text.outOfRange', { n: outsideCounts.value[key] }) : ''].filter(Boolean).join(' ');
const chartSummary = computed(() => (chartPanels.value.length ? '' : summaryOf(chartPayload.value, '')));
const chartSpec = computed(() => countingSpec(chartPayload.value, { ...options.value }, ''));
/** A cube dragged, or turned with the arrow keys: degrees. */
function turnView([turn, tilt]) {
  options.value = { ...options.value, viewTurn: (Math.round(options.value.viewTurn + turn) + 360) % 360, viewTilt: Math.min(90, Math.max(0, Math.round(options.value.viewTilt + tilt))) };
}
const chartTable = computed(() => tableFor(chartPayload.value));
const tableFor = (payload) => chartDataTable(payload, groupVariable.value?.label);
// Panels share their axes (unless a range is set): the y range of all panels (from 0 for bars), and the x range for
// numeric x axes, padded a little.
const sharedExtents = computed(() => {
  const payloads = chartPanels.value.map((panel) => panel.payload).filter(Boolean);
  return { x: sharedExtent(payloads, 'xExtent', horizontal.value), y: sharedExtent(payloads, 'yExtent', horizontal.value) };
});
function panelSpec(panel) {
  const settings = { ...options.value };
  const { x, y } = sharedExtents.value;
  // The values' axis is the horizontal one in a horizontal chart.
  const [valueMin, valueMax] = horizontal.value ? ['xMin', 'xMax'] : ['yMin', 'yMax'];
  if (y && (settings[valueMin] === null || settings[valueMax] === null)) [settings[valueMin], settings[valueMax]] = y;
  if (x && panel.payload.needsNumericX && (settings.xMin === null || settings.xMax === null)) [settings.xMin, settings.xMax] = x;
  return countingSpec(panel.payload, settings, panel.level);
}

// "Add to report": the chart as it is saved as an image, each panel a figure of its own.
const plots = new Map();
const keepPlot = (key) => (plot) => { if (plot) plots.set(key, plot); else plots.delete(key); };
const adding = ref(false);
async function addToReport() {
  const panels = chartPanels.value.length ? chartPanels.value.map(({ level }) => level) : [''];
  const nameOf = (variable) => variable?.label || variable?.name;
  const columns = [...new Set(drawnFrom().map(nameOf))];
  const kind = resultTypeLabel(chartType.value);
  const title = options.value.title.trim() || (columns.length ? `${kind} (${columns.join(', ')})` : kind);
  const summaries = chartPanels.value.length ? chartPanels.value.map(({ level, payload }) => [level, summaryOf(payload, level)]).filter(([, text]) => text).map((parts) => parts.join(': ')) : [chartSummary.value].filter(Boolean);
  const filtered = Boolean(unfilteredNote.value) && ((locale) => chartKindText(locale)('text.filterUnused', { n: chartRows.value.length }));
  const version = computeVersion;
  adding.value = true;
  try {
    const figures = [];
    for (const level of panels) {
      const plot = plots.get(level);
      if (!plot) continue;
      const made = await plot.exportSvg();
      try { figures.push({ title: level === '' ? title : `${nameOf(facetVariable.value)}: ${level}`, svg: serializeChartSvg(made.svg).source }); } finally { made.done(); }
    }
    // Changed meanwhile: the panels would not be of one chart.
    if (version !== computeVersion || !figures.length) throw new Error('The chart changed.');
    if (figures.some(({ svg }) => svg.length > MAX_REPORT_FIGURE_CHARS)) { notify(reportItemText(props.locale)('tooLarge'), { tone: 'error' }); return; }
    emit('report', { kind: 'chart', title, columns, figures, figuresFailed: panels.length - figures.length, notes: Object.fromEntries(RESULT_TABLE_LOCALES.map((locale) => [locale, [...summaries, ...(filtered ? [filtered(locale)] : [])]])) });
  } catch { notify(reportItemText(props.locale)('failed'), { tone: 'error' }); } finally { adding.value = false; }
}

// With many rows the page is told first that a chart is being drawn, until PlotChart has drawn it.
const MANY_ROWS = 10_000;
const working = ref(false);
async function computeChart() {
  const version = ++computeVersion;
  initializeVariables();
  chartError.value = '';
  chartStatus.value = 'loading';
  try {
    working.value = chartRows.value.length > MANY_ROWS;
    if (working.value) {
      await nextPaint();
      if (version !== computeVersion) return;
    }
    const rows = validRows();
    // In turns, so that the page is not held up at one stretch.
    if (working.value) {
      await nextPaint();
      if (version !== computeVersion) return;
    }
    await computePanels(rows, version);
  } catch (error) {
    if (version !== computeVersion) return;
    chartError.value = error.message || String(error);
    chartStatus.value = 'error';
    working.value = false;
    chartPayload.value = null;
    chartPanels.value = [];
  }
}

/** The chart, or one panel per value of the panel column (a panel that cannot be drawn says why). */
async function computePanels(data, version) {
  clearBrush();
  const facet = facetVariable.value;
  let panels = [];
  if (!facet) {
    const payload = await buildPayload(data);
    if (working.value) await nextPaint();
    if (version !== computeVersion) return;
    chartPayload.value = payload;
  } else {
    const levels = groupLevels(facet, data);
    const panelGroups = groupVariable.value ? rawGroups(groupVariable.value, data) : undefined;
    const facetColumn = { name: facet.name, numeric: ['number', 'integer'].includes(facet.type) };
    for (const level of levels) {
      try {
        const payload = await buildPayload(data.filter((row) => String(row[facet.name]) === level), data);
        panels.push({ level, payload: { ...payload, panelGroups, facetCondition: equalsCondition(facetColumn, level), facetColumn } });
      } catch (error) {
        panels.push({ level, error: error.message || String(error) });
      }
    }
    if (version !== computeVersion) return;
    const first = panels.find((panel) => panel.payload);
    if (!first) throw new Error(panels[0]?.error || t.value('noNumeric'));
    chartPayload.value = first.payload;
  }
  chartPanels.value = panels;
  outsideCounts.value = {};
  chartTitle.value = rt.value('chartTitle') + ': ' + resultTypeLabel(chartType.value);
  chartStatus.value = 'ready';
}

/** One chart's data from rows (all the rows, or one panel's), see charts/types/. */
async function buildPayload(data, allData = data) {
  return chartData({
    kind: chartType.value, data, allData, xVariable: xVariable.value, yVariable: slots.value && !slots.value.y ? undefined : yVariable.value,
    groupVariable: slots.value && !slots.value.group ? undefined : groupVariable.value, labelVariable: labelVariable.value, columnVariables: columnVariables.value, locale: props.locale,
    sizeVariable: sizeVariable.value, colorVariable: colorVariable.value,
    xCategorical: categoricalVariables.value.some((v) => v.id === xVariableId.value), options: options.value,
    t: t.value, rt: rt.value, resultLocale: resultLocale.value,
    positiveLevel: positiveLevel.value, responseLevels: responseLevels.value, rocDirection: rocDirection.value,
    acfType: acfType.value, naAction: naAction.value, lagMax: lagMax.value,
  });
}

watch(() => [chartRows.value, props.dataset.revision, props.dataset.variables.map((v) => v.id + ':' + v.type + ':' + v.role).join('|'), chartType.value, xVariableId.value, yVariableId.value, groupVariableId.value, options.value.xScale, options.value.yScale, options.value.trend, options.value.normalReference, options.value.boxPoints, options.value.pointLayout, options.value.jitterWidth, options.value.boxMean, options.value.whisker, options.value.violin, options.value.breaks, options.value.binCount, options.value.binWidth, options.value.binStart, options.value.yValue, options.value.cumulative, options.value.normalCurve, options.value.densityCurve, options.value.smooth, options.value.smoothSpan, options.value.fitByGroup, options.value.sizeBy, options.value.colorBy, options.value.barValue, options.value.errorBar, options.value.barArrangement, options.value.arrangement, options.value.barSort, options.value.ciLevel, options.value.summaryStat, options.value.summaryInterval, options.value.summaryPoints, options.value.facetBy, options.value.orientation, options.value.labelBy, options.value.columns.join('|'), JSON.stringify(options.value.consort), chartType.value === 'consort' && options.value.fontSize, ...CHART_KIND_FIELDS.filter(({ view }) => !view).map(({ key }) => options.value[key]), positiveLevel.value, rocDirection.value, acfType.value, naAction.value, lagMax.value, props.locale, resultLocale.value], computeChart);
onMounted(computeChart);
onBeforeUnmount(() => { computeVersion += 1; });
</script>

<template>
  <section class="chart-builder" aria-labelledby="chart-builder-title" :data-chart-status="chartStatus">
    <div class="chart-builder-heading">
      <div class="heading-with-tip"><h2 id="chart-builder-title">{{ typeLabel(chartType) }}</h2><FigureTip v-if="chartType === 'box'" name="box" :locale="locale" /></div>
      <AnalysisPresetButton :presets="examples" :busy="exampleBusy" :label="exampleCopy.loadExample" :menu-label="chartKindText(locale)('text.examples')" @choose="(example) => emit('load-example', example, options)" />
    </div>
    <div class="chart-builder-body">
      <div ref="figureElement" class="chart-builder-figure" :class="{ 'chart-builder-figure--sticky': stickyFigure }" :style="{ '--chart-sticky-top': stickyTop + 'px' }">
        <div class="chart-controls">
          <!-- The type picker sits in the centre heading, right of the view switch (as the analysis picker). -->
          <Teleport v-if="typePicker" to="#centre-nav-picker" defer><ChartTypeBrowser :kind="chartType" :locale="locale" :copy="typeCopy" :label="typeLabel" :columns="columnCounts" @select="chooseType" /></Teleport>
          <template v-if="slots">
            <ChartColumnField v-if="slots.x" id="chart-x" v-model="xVariableId" :label="optionCopy[slots.x.label]" :variables="slotColumns(slots.x)" :dataset="dataset" :locale="locale" :empty="slots.x.optional ? t('none') : ''" />
            <ChartColumnField v-if="slots.y" id="chart-y" v-model="yVariableId" :label="optionCopy[slots.y.label]" :variables="slotColumns(slots.y)" :dataset="dataset" :locale="locale" :empty="slots.y.optional ? t('none') : ''" />
            <ChartColumnField v-if="slots.group" id="chart-group" v-model="groupVariableId" :label="optionCopy[slots.group.label]" :variables="slotColumns(slots.group)" :dataset="dataset" :locale="locale" :empty="slots.group.optional ? t('none') : ''" />
          </template>
          <ChartColumnField v-if="!slots && chartType !== 'box'" id="chart-x" v-model="xVariableId" :label="t(chartType === 'roc' ? 'rocOutcome' : chartType === 'ccf' ? 'seriesX' : ['acf','pacf'].includes(chartType) ? 'seriesVariable' : 'xAxis')" :variables="(['bar', 'summary'].includes(chartType) ? barVariables : chartType === 'roc' ? categoricalVariables : numericVariables)" :dataset="dataset" :locale="locale" />
          <ChartColumnField v-if="chartType === 'box'" id="chart-x" v-model="xVariableId" :label="t('xAxis')" :variables="categoricalVariables" :dataset="dataset" :locale="locale" :empty="t('none')" />
          <ChartColumnField v-if="['scatter','line','box','roc','ccf','summary'].includes(chartType) || (chartType === 'bar' && options.barValue !== 'count')" id="chart-y" v-model="yVariableId" :label="t(chartType === 'roc' ? 'rocPredictor' : chartType === 'ccf' ? 'seriesY' : 'yAxis')" :variables="numericVariables" :dataset="dataset" :locale="locale" />
          <ChartColumnField v-if="GROUP_KINDS.includes(chartType)" id="chart-group" v-model="groupVariableId" :label="t('groupBy')" :variables="categoricalVariables" :dataset="dataset" :locale="locale" :empty="t('none')" />
          <div v-if="['acf','pacf','ccf'].includes(chartType)" class="chart-control-tip"><label><span>{{ t('lagMax') }}</span><input v-model.number="lagMax" type="number" min="1" :max="Math.max(1, dataset.rows.length - 1)" :placeholder="t('automatic')"></label><SettingTip name="chart.lag" :label="t('lagMax')" :locale="locale" /></div>
          <div v-if="['acf','ccf'].includes(chartType)" class="chart-control-tip"><label><span>{{ t(chartType === 'ccf' ? 'ccfType' : 'acfType') }}</span><select v-model="acfType"><option value="correlation">{{ t('correlation') }}</option><option value="covariance">{{ t(chartType === 'ccf' ? 'crossCovariance' : 'autocovariance') }}</option></select></label><SettingTip name="chart.acfType" :label="t(chartType === 'ccf' ? 'ccfType' : 'acfType')" :locale="locale" /></div>
          <div v-if="['acf','pacf','ccf'].includes(chartType)" class="chart-control-tip"><label><span>{{ t('missingValues') }}</span><select v-model="naAction"><option value="fail">{{ t('missingFail') }}</option><option value="pass">{{ t('missingPairwise') }}</option></select></label><SettingTip name="chart.missing" :label="t('missingValues')" :locale="locale" /></div>
          <div v-if="chartType === 'roc' && responseLevels.length" class="chart-control-tip"><label><span>{{ t('positiveClass') }}</span><select v-model="positiveLevel"><option v-for="level in responseLevels" :key="level" :value="level">{{ level }}</option></select></label><SettingTip name="chart.positive" :label="t('positiveClass')" :locale="locale" /></div>
          <div v-if="chartType === 'roc'" class="chart-control-tip"><label><span>{{ t('rocDirection') }}</span><select v-model="rocDirection"><option value="auto">{{ t('directionAuto') }}</option><option value="higher">{{ t('casesHigher') }}</option><option value="lower">{{ t('casesLower') }}</option></select></label><SettingTip name="chart.direction" :label="t('rocDirection')" :locale="locale" /></div>
        </div>
        <div class="chart-actions"><ResultLanguageToggle class="chart-result-language" />
          <button type="button" class="ui-button ui-button--secondary add-to-report" :disabled="chartStatus !== 'ready' || working || adding" @click="addToReport">{{ reportItemText(locale)('add') }}</button></div>
        <!-- Where the chart would be: below the long list of settings nobody sees it. -->
        <p v-if="chartError" class="chart-error" role="alert">{{ chartError }}</p>
        <DrawingNote v-if="working && (!chartPayload || chartPanels.length)" :locale="locale" />
        <p v-if="chartSummary" class="chart-summary">{{ chartSummary }}</p>
        <div v-if="chartPanels.length" class="chart-panels" :style="{ gridTemplateColumns: 'repeat(' + panelColumns + ', minmax(0, 1fr))' }">
          <figure v-for="panel in chartPanels" :key="panel.level" class="chart-panel">
            <figcaption>{{ (facetVariable?.label || facetVariable?.name) + ': ' + panel.level }}</figcaption>
            <PlotChart :ref="keepPlot(panel.level)" :paper="false" v-if="panel.payload" :hold="chartStatus==='loading'" @drawn="working = false" :turnable="optionContext.turns" @turn="turnView" :brush="brushable" :context-menu="contextMenuOn ? contextMenuFor(panel.payload) : null" @brush="(range) => onBrush(panel.payload, range)" :spec="panelSpec(panel)" :title="chartTitle + ' — ' + panel.level" :export-size="exportSize" :table="tableFor(panel.payload)" :locale="locale" :height="260" host-class="chart-plot" filename="rstats-studio-chart" />
            <p v-else class="chart-error">{{ panel.error }}</p>
            <p v-if="summaryOf(panel.payload, panel.level)" class="chart-summary">{{ summaryOf(panel.payload, panel.level) }}</p>
          </figure>
        </div>
        <PlotChart :ref="keepPlot('')" :paper="false" v-else-if="chartPayload" :turnable="optionContext.turns" @turn="turnView" :brush="brushable" :context-menu="contextMenuOn ? contextMenuFor(chartPayload) : null" @brush="(range) => onBrush(chartPayload, range)" :aria-busy="chartStatus==='loading'" :hold="chartStatus==='loading'" :busy="working" @drawn="working = false" :spec="chartSpec" :title="chartTitle" :export-size="exportSize" :table="chartTable" :locale="locale" :height="Math.max(chartHeight, Math.min(1600, chartPayload.height ?? 0))" host-class="chart-plot" filename="rstats-studio-chart" />
        <p v-if="unfilteredNote" class="chart-hint chart-unfiltered">{{ unfilteredNote }}</p>
      </div>
      <ChartOptionsPanel :dataset="dataset" v-model="options" :context="optionContext" :locale="locale" :t="t">
        <ConsortForm v-if="chartType === 'consort'" :model-value="options.consort" :locale="locale" @update:model-value="(consort) => { options = { ...options, consort }; }" />
        <ColumnListPicker v-if="slots?.columns" id="chart-columns" :model-value="options.columns" :label="optionCopy[slots.columns.label]" :hint="optionCopy[slots.columns.label + 'Hint']" :kind="{ numeric: 'variables', any: 'predictors' }[slots.columns.kind] ?? 'factors'"
          :accepts="{ ids: listColumns.map((v) => v.id), reason: 'scale' }" :required="slots.columns.min > 0" :min="slots.columns.min" :max="slots.columns.max" :order="slots.columns.order" :dataset="dataset" :locale="locale" @update:model-value="setColumns" />
      </ChartOptionsPanel>
    </div>
    <p v-if="pointNote" class="chart-hint">{{ pointNote }}</p>
    <p v-if="brushedCount !== null" class="chart-brush-status" role="status">{{ optionCopy[markedBy === 'brush' ? 'brushed' : brushedCount === 1 ? 'markedOne' : 'marked'].replace('{n}', brushedCount) }}
      <button type="button" class="ui-button ui-button--text" @click="clearBrush">{{ optionCopy[markedBy === 'brush' ? 'brushClear' : 'context.clear'] }}</button></p>
    <p v-else-if="contextMenuOn && chartPayload" class="chart-hint">{{ (brushable ? optionCopy.brushHint + ' ' : '') + optionCopy.contextHint }}</p>
    <p v-if="!chartError && optionContext.turns" class="chart-hint">{{ optionCopy['text.turnHint'] }}</p>
    <p v-else-if="!chartError" class="chart-hint">{{ ['acf','pacf','ccf'].includes(chartType) ? t('timeOrderHint') : t('chartHint') }}</p>
  </section>
</template>
