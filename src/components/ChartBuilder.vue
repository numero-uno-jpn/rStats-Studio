<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createTranslator } from '../i18n/messages.js';
import { loadRStats, loadRStatsArea, loadRStatsPlot } from '../services/rstats.js';
import PlotChart from './PlotChart.vue';
import ResultLanguageToggle from './ResultLanguageToggle.vue';
import { chartBuilderSpec, HORIZONTAL_KINDS } from '../charts/chart-builder.js';
import ChartColumnField from './ChartColumnField.vue';
import SettingTip from './SettingTip.vue';
import ChartOptionsPanel from './ChartOptionsPanel.vue';
import AnalysisPicker from './AnalysisPicker.vue';
import { CHART_TYPE_LABELS, chartTypeGroups } from '../charts/chart-types.js';
import { normalizeChartOptions } from '../charts/chart-options.js';
import { readChartColors } from '../charts/theme-colors.js';
import { beeswarmOffsets, histogramBreaks, jitterOffsets } from '../charts/chart-layout.js';
import { chartOptionMessages, chartTypeMessages } from '../i18n/app-copy.js';
import { categoryLevels } from '../services/frequencies.js';
import { chartTarget, equalsCondition } from '../charts/chart-targets.js';
import { notify } from '../composables/useNotifications.js';

// select-rows: row ids to mark in the worksheet; reveal-row: a row to show there; row-filter: the new row filter.
const emit = defineEmits(['select-rows', 'reveal-row', 'row-filter']);
const props = defineProps({
  dataset: { type: Object, required: true },
  locale: { type: String, default: 'en' },
  // Whether the type picker shows in the centre heading (not while the analysis picker takes its place).
  typePicker: { type: Boolean, default: true },
});
const chartType = ref('histogram');
const xVariableId = ref('');
const yVariableId = ref('');
const groupVariableId = ref('');
// The settings (charts/chart-options.js), kept for each chart type and remembered in this browser.
const OPTIONS_STORAGE_KEY = 'rStatsStudioChartOptions';
function readSavedOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(OPTIONS_STORAGE_KEY) || '{}');
    return Object.fromEntries(Object.entries(saved).map(([kind, values]) => [kind, normalizeChartOptions(values)]));
  } catch { return {}; }
}
const optionsByKind = ref(readSavedOptions());
const options = computed({
  get: () => optionsByKind.value[chartType.value] ?? normalizeChartOptions({}),
  set: (values) => { optionsByKind.value = { ...optionsByKind.value, [chartType.value]: normalizeChartOptions(values) }; },
});
watch(optionsByKind, (values) => { try { localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(values)); } catch { /* a preference only */ } });
const positiveLevel = ref('');
const rocDirection = ref('auto');
const acfType = ref('correlation');
const naAction = ref('fail');
const lagMax = ref('');
const chartSummary = ref('');
const chartError = ref('');
const chartStatus = ref('idle');
const chartPayload = ref(null);
const chartTitle = ref('');
let computeVersion = 0;
let rStatsPlotModule = null;
let rStatsTestModule = null;
let rStatsTimeseriesModule = null;

const t = computed(() => createTranslator(props.locale));
// The chart's own texts (title, axis names, "Count", its summary) follow the result language (§29); the settings,
// hints and errors stay in the UI language.
const resultLanguage = inject('resultLanguage', null);
const resultLocale = computed(() => resultLanguage?.resultLocale.value ?? props.locale);
const rt = computed(() => createTranslator(resultLocale.value));
const resultTypeCopy = computed(() => chartTypeMessages[resultLocale.value] || chartTypeMessages.en);
const resultTypeLabel = (kind) => (CHART_TYPE_LABELS[kind] ? rt.value(CHART_TYPE_LABELS[kind]) : resultTypeCopy.value['label.' + kind] || kind);
// The type picker: the analysis picker with the chart types' groups, names and needs.
const typeCopy = computed(() => chartTypeMessages[props.locale] || chartTypeMessages.en);
const typeSearch = ref('');
const typeLabel = (kind) => (CHART_TYPE_LABELS[kind] ? t.value(CHART_TYPE_LABELS[kind]) : typeCopy.value['label.' + kind] || kind);
const typeNote = (kind) => typeCopy.value['note.' + kind] || '';
const typeGroups = computed(() => chartTypeGroups({ search: typeSearch.value, label: typeLabel, note: typeNote, groupLabel: (id) => typeCopy.value['group.' + id] }));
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
const optionContext = computed(() => ({
  kind: chartType.value,
  hasGroup: Boolean(groupVariable.value) && GROUP_KINDS.includes(chartType.value),
  numericX: horizontal.value || !['bar', 'box', 'summary'].includes(chartType.value),
  numericY: !horizontal.value,
  numericColumns: numericVariables.value.map((v) => ({ id: v.id, label: v.label || v.name })),
  categoryColumns: categoricalVariables.value.map((v) => ({ id: v.id, label: v.label || v.name })),
  colors: themeColors.value,
}));
// The columns chosen in the settings that set the points' size and colour (scatter plot).
const sizeVariable = computed(() => (chartType.value === 'scatter' ? numericVariables.value.find((v) => v.id === options.value.sizeBy) : undefined));
// The column the chart is split into panels by (one chart per value, in the column's order).
const facetVariable = computed(() => categoricalVariables.value.find((v) => v.id === options.value.facetBy));
const chartPanels = ref([]);
// Points chosen by dragging a rectangle over a scatter or line chart (their rows are marked in the worksheet).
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
      ...(target.condition ? [
        { id: 'keep', label: copy['context.keep'], run: filterWith(target.condition) },
        { id: 'drop', label: copy['context.drop'], run: filterWith(`!(${target.condition})`) },
      ] : []),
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
const colorVariable = computed(() => (chartType.value === 'scatter' ? numericVariables.value.find((v) => v.id === options.value.colorBy) : undefined));
const responseLevels = computed(() => {
  if (!xVariable.value) return [];
  return [...new Set(props.dataset.rows.map((row) => row[xVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String))].sort();
});

function initializeVariables() {
  const allowedX = ['bar', 'summary'].includes(chartType.value) ? barVariables.value : ['roc', 'box'].includes(chartType.value) ? categoricalVariables.value : numericVariables.value;
  // A box plot's X column (its categories) is optional: none by default.
  if (!allowedX.some((v) => v.id === xVariableId.value) && !(chartType.value === 'box' && xVariableId.value === '')) {
    xVariableId.value = chartType.value === 'box' ? '' : allowedX[0]?.id || '';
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
  ].filter(Boolean))];
  return props.dataset.rows.map((row) => {
    // The row id: points chosen on the chart are shown in the worksheet (brush).
    const item = { __rowId: row.__rowId };
    for (const name of names) {
      const value = row[name];
      item[name] = value === '' ? null : value;
    }
    return item;
  });
}

const chartSpec = computed(() => {
  const payload = chartPayload.value;
  const settings = { ...options.value };
  return (Plot, context) => chartBuilderSpec(Plot, context, { ...payload, options: settings });
});
const chartTable = computed(() => tableFor(chartPayload.value));
// The group column's heading in a data table: the column's name.
const groupLabel = (payload) => groupVariable.value?.label || payload.groupField;
function tableFor(payload) {
  if (!payload) return { columns: [], rows: [] };
  const { kind, xLabel, yLabel, xField, yField, layers } = payload;
  if (kind === 'histogram') return { columns: [...(payload.groupField ? [{ key: 'group', label: groupLabel(payload) }] : []), { key: 'x0', label: xLabel + ' >' }, { key: 'x1', label: xLabel + ' ≤' }, { key: 'y', label: yLabel }], rows: layers.bars };
  const groupColumn = payload.groupField ? [{ key: 'group', label: groupLabel(payload) }] : [];
  if (kind === 'density') return { columns: [...groupColumn, { key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.curve };
  if (kind === 'ecdf') return { columns: [...groupColumn, { key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.steps };
  if (kind === 'qq') return { columns: [...groupColumn, { key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.points };
  if (kind === 'roc') return { columns: [{ key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.curve };
  if (['acf', 'pacf', 'ccf'].includes(kind)) return { columns: [{ key: 'lag', label: xLabel }, { key: 'acf', label: yLabel }], rows: layers.bars };
  if (kind === 'summary') return { columns: [{ key: 'x', label: xLabel }, ...(payload.groupField ? [{ key: 'group', label: groupLabel(payload) }] : []), { key: 'y', label: yLabel }, { key: 'lower', label: '−' }, { key: 'upper', label: '+' }, { key: 'n', label: 'n' }], rows: layers.cells };
  if (kind === 'bar') return { columns: [{ key: 'x', label: xLabel }, ...(payload.groupField ? [{ key: 'group', label: groupLabel(payload) }] : []), { key: 'y', label: yLabel }, { key: 'n', label: 'n' }], rows: layers.bars };
  if (kind === 'box') return { columns: [{ key: 'x', label: xLabel }, ...(layers.dodged ? [{ key: 'group', label: groupLabel(payload) }] : []), { key: 'median', label: yLabel }], rows: layers.boxes };
  if (kind === 'scatter' || kind === 'line') return { columns: [{ key: xField, label: xLabel }, { key: yField, label: yLabel }], rows: layers.valid };
  return { columns: [], rows: [] };
}
// Panels share their axes (unless a range is set): the y range of all panels (from 0 for bars), and the x range for
// numeric x axes, padded a little.
const sharedExtents = computed(() => {
  const payloads = chartPanels.value.map((panel) => panel.payload).filter(Boolean);
  const join = (key) => {
    const values = payloads.flatMap((payload) => payload[key] ?? []).filter(Number.isFinite);
    if (!values.length) return null;
    let [min, max] = [Math.min(...values), Math.max(...values)];
    if (key === 'yExtent' && payloads.some((payload) => payload.zeroBased)) min = Math.min(0, min);
    const pad = (max - min) * 0.04 || 1;
    return [min - (key === 'yExtent' && min === 0 ? 0 : pad), max + pad];
  };
  return { x: join('xExtent'), y: join('yExtent') };
});
function panelSpec(panel) {
  const settings = { ...options.value };
  const { x, y } = sharedExtents.value;
  // The values' axis is the horizontal one in a horizontal chart.
  const [valueMin, valueMax] = horizontal.value ? ['xMin', 'xMax'] : ['yMin', 'yMax'];
  if (y && (settings[valueMin] === null || settings[valueMax] === null)) [settings[valueMin], settings[valueMax]] = y;
  if (x && panel.payload.needsNumericX && (settings.xMin === null || settings.xMax === null)) [settings.xMin, settings.xMax] = x;
  return (Plot, context) => chartBuilderSpec(Plot, context, { ...panel.payload, options: settings });
}

async function computeChart() {
  const version = ++computeVersion;
  initializeVariables();
  chartError.value = '';
  chartSummary.value = '';
  chartStatus.value = 'loading';
  try {
    await computePanels(validRows(), version);
  } catch (error) {
    if (version !== computeVersion) return;
    chartError.value = error.message || String(error);
    chartStatus.value = 'error';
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
    if (version !== computeVersion) return;
    chartPayload.value = payload;
  } else {
    const present = (value) => value !== null && value !== undefined && value !== '';
    const values = [...new Set(data.map((row) => row[facet.name]).filter(present).map(String))];
    const levels = categoryLevels(facet, values)?.filter((level) => values.includes(level)) ?? [...values].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const facetColumn = { name: facet.name, numeric: ['number', 'integer'].includes(facet.type) };
    for (const level of levels) {
      try {
        const payload = await buildPayload(data.filter((row) => String(row[facet.name]) === level));
        panels.push({ level, payload: { ...payload, facetCondition: equalsCondition(facetColumn, level) } });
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
  chartTitle.value = rt.value('chartTitle') + ': ' + resultTypeLabel(chartType.value);
  chartStatus.value = 'ready';
}

/** The groups' values (as text) in the column's own order: an ordered column's levels, else natural order; only those in the rows. */
function groupLevels(variable, rows) {
  const values = [...new Set(rows.map((row) => row[variable.name]).filter((value) => value !== null && value !== undefined && value !== '').map(String))];
  return categoryLevels(variable, values)?.filter((level) => values.includes(level)) ?? values.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** One chart's data from rows (all the rows, or one panel's): computed with rStats.js, see each type below. */
async function buildPayload(data) {
  {
    let layers = {};
    let xLabel = xVariable.value?.label || xVariable.value?.name || '';
    let yLabel = yVariable.value?.label || yVariable.value?.name || '';
    let needsNumericX = false;
    let xScaleValues = [];
    let yScaleValues = [];
    let xField;
    let yField;
    let groupField;
    let sizeField;
    let colorValueField;
    // The rows behind each bar, box or cell, and their columns (charts/chart-targets.js, the right-click menu).
    let targetRows = data;
    const targetColumns = {};
    const asColumn = (variable) => ({ name: variable.name, numeric: ['number', 'integer'].includes(variable.type) });
    // The group column's own values (a number stays a number, as in the rows the points are drawn from) in its order.
    const rawGroups = (rows) => groupLevels(groupVariable.value, rows).map((level) => rows.find((row) => String(row[groupVariable.value.name]) === level)[groupVariable.value.name]);
    let firstEdge;
    if (chartType.value === 'histogram') {
      if (!xVariable.value || !['number', 'integer'].includes(xVariable.value.type)) throw new Error(t.value('chartNeedsNumericX'));
      needsNumericX = true;
      const isNumber = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
      const rows = data.filter((row) => isNumber(row[xVariable.value.name]));
      const values = rows.map((row) => Number(row[xVariable.value.name]));
      if (!values.length) throw new Error(t.value('noNumeric'));
      xScaleValues = values;
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      // rStats.js counts the cells (histPlotData). Groups use the cells of the whole column, so their bars line up.
      const settings = options.value;
      const overall = rStatsPlotModule.histPlotData(values, { breaks: histogramBreaks(values, settings) });
      const edges = [overall.layers.bars[0].x0, ...overall.layers.bars.map((bar) => bar.x1)];
      const groupName = groupVariable.value?.name;
      const levels = groupName ? groupLevels(groupVariable.value, rows) : [];
      const sets = levels.length
        ? levels.map((group) => ({ group, values: rows.filter((row) => String(row[groupName]) === group).map((row) => Number(row[xVariable.value.name])) }))
        : [{ group: null, values }];
      const cumulative = settings.cumulative && settings.yValue !== 'density';
      const heightOf = (bar, n) => (settings.yValue === 'density' ? bar.density : settings.yValue === 'proportion' ? bar.count / n : bar.count);
      const bars = sets.flatMap(({ group, values: groupValues }) => {
        const cells = levels.length ? rStatsPlotModule.histPlotData(groupValues, { breaks: edges }).layers.bars : overall.layers.bars;
        let total = 0;
        return cells.map((bar) => {
          total += heightOf(bar, groupValues.length);
          return { ...bar, group, y: cumulative ? total : heightOf(bar, groupValues.length) };
        });
      });
      layers = { bars, groups: sets.map(({ group }) => group) };
      // Curves on the scale of the bars: the normal curve from the mean and SD (rStats.js dnorm / pnorm) and the
      // kernel density (rStats.js densityPlotData), times n × the cell width for counts, the cell width for proportions.
      if (settings.normalCurve || (settings.densityCurve && !cumulative)) {
        const api = await loadRStats();
        const width = (edges[edges.length - 1] - edges[0]) / (edges.length - 1);
        const grid = Array.from({ length: 101 }, (_, index) => edges[0] + ((edges[edges.length - 1] - edges[0]) * index) / 100);
        const scale = (n) => (settings.yValue === 'count' ? n * width : settings.yValue === 'proportion' ? width : 1);
        if (settings.normalCurve) {
          layers.normal = sets.flatMap(({ group, values: groupValues }) => {
            const mean = api.core.mean(groupValues);
            const sd = api.core.sd(groupValues);
            if (!Number.isFinite(mean) || !(sd > 0)) return [];
            const n = groupValues.length;
            return grid.map((x) => ({ group, x, y: cumulative ? api.core.pnorm(x, { mean, sd }) * (settings.yValue === 'count' ? n : 1) : api.core.dnorm(x, { mean, sd }) * scale(n) }));
          });
        }
        if (settings.densityCurve && !cumulative) {
          layers.kernel = sets.filter(({ values: groupValues }) => groupValues.length >= 2).flatMap(({ group, values: groupValues }) => rStatsPlotModule.densityPlotData(groupValues).layers.curve
            .map((point) => ({ group, x: point.x, y: point.y * scale(groupValues.length) })));
        }
      }
      yScaleValues = bars.map((bar) => bar.y).concat((layers.normal ?? []).map((point) => point.y), (layers.kernel ?? []).map((point) => point.y));
      const optionCopy = chartOptionMessages[resultLocale.value] || chartOptionMessages.en;
      yLabel = optionCopy['yValue.' + settings.yValue] + (cumulative ? ' (' + optionCopy.cumulative + ')' : '');
      groupField = levels.length ? groupName : undefined;
      targetRows = rows;
      targetColumns.x = asColumn(xVariable.value);
      if (groupField) targetColumns.group = asColumn(groupVariable.value);
      firstEdge = edges[0];
    } else if (chartType.value === 'density' || chartType.value === 'ecdf' || chartType.value === 'qq') {
      if (!xVariable.value) throw new Error(t.value('chartNeedsNumericX'));
      // With groups, rStats.js computes each group's curve, steps or Q–Q points (groups of fewer than two values are
      // left out); each point carries its group.
      const xName = xVariable.value.name;
      const groupName = groupVariable.value?.name;
      const present = (value) => value !== null && value !== undefined && value !== '';
      const usable = data.filter((row) => present(row[xName]) && Number.isFinite(Number(row[xName])) && (!groupName || present(row[groupName])));
      const values = usable.map((row) => Number(row[xName]));
      if (values.length < 2) throw new Error(t.value('chartNeedsTwoObservations'));
      const sets = groupName
        ? groupLevels(groupVariable.value, usable).map((group) => ({ group, values: usable.filter((row) => String(row[groupName]) === group).map((row) => Number(row[xName])) })).filter((set) => set.values.length >= 2)
        : [{ group: null, values }];
      if (!sets.length) throw new Error(t.value('chartNeedsTwoObservations'));
      xScaleValues = sets.flatMap((set) => set.values);
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const compute = chartType.value === 'density' ? rStatsPlotModule.densityPlotData : chartType.value === 'ecdf' ? rStatsPlotModule.ecdfPlotData : rStatsPlotModule.qqPlotData;
      const results = sets.map((set) => ({ ...set, plotData: compute(set.values) }));
      const plotData = results[0].plotData;
      const tagged = (layer) => results.flatMap(({ group, plotData: groupData }) => (group === null ? groupData.layers[layer] : groupData.layers[layer].map((point) => ({ ...point, group }))));
      if (chartType.value === 'density') {
        layers = { curve: tagged('curve') };
        yScaleValues = layers.curve.map((point) => Number(point.y));
        if (options.value.normalReference) {
          const api = await loadRStats();
          // The normal reference of each group, from its mean and SD (rStats.js mean / sd / dnorm).
          const references = results.map(({ group, values: groupValues, plotData: groupData }) => {
            const mean = api.core.mean(groupValues);
            const sd = api.core.sd(groupValues);
            if (!Number.isFinite(mean) || !Number.isFinite(sd) || !(sd > 0)) return null;
            return { mean, sd, points: groupData.layers.curve.map((point) => ({ x: point.x, y: api.core.dnorm(point.x, { mean, sd }), ...(group === null ? {} : { group }) })) };
          });
          const drawn = references.filter(Boolean);
          if (drawn.length) {
            layers.reference = drawn.flatMap((reference) => reference.points);
            yScaleValues.push(...layers.reference.map((point) => point.y));
            chartSummary.value = rt.value('normalReferenceDescription') + (results.length === 1 ? ' (mean = ' + drawn[0].mean.toPrecision(4) + ', SD = ' + drawn[0].sd.toPrecision(4) + ')' : '');
          } else {
            chartSummary.value = rt.value('normalReferenceUnavailable');
          }
        }
        yLabel = plotData.meta?.yLabel || rt.value('density');
      } else if (chartType.value === 'ecdf') {
        layers = { steps: tagged('steps') };
        yScaleValues = layers.steps.map((point) => Number(point.y));
        yLabel = plotData.meta?.yLabel || rt.value('cumulativeProbability');
      } else {
        layers = { points: tagged('points'), line: tagged('line') };
        xScaleValues = layers.points.map((point) => Number(point.x));
        yScaleValues = layers.points.map((point) => Number(point.y));
        xLabel = rt.value('theoreticalQuantile');
        yLabel = xVariable.value.label || xVariable.value.name;
      }
      if (groupName) {
        layers.groups = results.map((result) => result.group);
        groupField = groupName;
      }
      needsNumericX = true;
    } else if (chartType.value === 'roc') {
      if (!xVariable.value || !yVariable.value) throw new Error(t.value('rocNeedsPredictor'));
      const observedLevels = responseLevels.value;
      if (observedLevels.length !== 2) throw new Error(t.value('rocNeedsBinaryOutcome'));
      if (!positiveLevel.value || !observedLevels.includes(positiveLevel.value)) throw new Error(t.value('rocNeedsBinaryOutcome'));
      const controlLevel = observedLevels.find((level) => level !== positiveLevel.value);
      const response = data.map((row) => row[xVariable.value.name] === null ? null : String(row[xVariable.value.name]));
      const predictor = data.map((row) => row[yVariable.value.name] === null ? NaN : Number(row[yVariable.value.name]));
      if (!rStatsTestModule) rStatsTestModule = await loadRStatsArea('tests');
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const fit = rStatsTestModule.roc(response, predictor, { levels: [controlLevel, positiveLevel.value], direction: rocDirection.value === 'higher' ? '<' : rocDirection.value === 'lower' ? '>' : 'auto' });
      const rocData = rStatsPlotModule.rocPlotData(fit);
      layers = { diagonal: rocData.layers.diagonal, curve: rocData.layers.curve, best: rocData.layers.best };
      xLabel = rt.value('falsePositiveRate');
      yLabel = rt.value('sensitivity');
      xScaleValues = rocData.layers.curve.map((point) => Number(point.x));
      yScaleValues = rocData.layers.curve.map((point) => Number(point.y));
      chartSummary.value = rt.value('auc') + ': ' + Number(rocData.meta.auc).toFixed(3);
    } else if (chartType.value === 'ccf') {
      if (!xVariable.value || !yVariable.value || xVariable.value.id === yVariable.value.id) throw new Error(t.value('chartNeedsTwoNumeric'));
      const xValues = data.map((row) => row[xVariable.value.name] === null ? NaN : Number(row[xVariable.value.name]));
      const yValues = data.map((row) => row[yVariable.value.name] === null ? NaN : Number(row[yVariable.value.name]));
      if (xValues.filter(Number.isFinite).length < 2 || yValues.filter(Number.isFinite).length < 2) throw new Error(t.value('chartNeedsTwoObservations'));
      const lagValue = Number(lagMax.value);
      const lagOption = Number.isInteger(lagValue) && lagValue > 0 ? { lagMax: lagValue } : {};
      if (!rStatsTimeseriesModule) rStatsTimeseriesModule = await loadRStatsArea('timeseries');
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const fit = rStatsTimeseriesModule.ccf(xValues, yValues, { type: acfType.value, naAction: naAction.value, ...lagOption });
      const correlationData = rStatsPlotModule.acfPlotData(fit);
      layers = { band: correlationData.layers.band, bars: correlationData.layers.bars };
      xLabel = rt.value('lag');
      yLabel = acfType.value === 'covariance' ? rt.value('crossCovariance') : rt.value('crossCorrelation');
      xScaleValues = correlationData.layers.bars.map((point) => Number(point.lag));
      yScaleValues = correlationData.layers.bars.map((point) => Number(point.acf)).concat(correlationData.layers.band.flatMap((point) => [Number(point.lower), Number(point.upper)]));
      needsNumericX = true;
      chartSummary.value = rt.value('observationsUsed') + ': ' + fit.nUsed;
    } else if (chartType.value === 'acf' || chartType.value === 'pacf') {
      if (!xVariable.value) throw new Error(t.value('chartNeedsNumericX'));
      const values = data.map((row) => row[xVariable.value.name] === null ? NaN : Number(row[xVariable.value.name]));
      if (values.filter(Number.isFinite).length < 2) throw new Error(t.value('chartNeedsTwoObservations'));
      const lagValue = Number(lagMax.value);
      const lagOption = Number.isInteger(lagValue) && lagValue > 0 ? { lagMax: lagValue } : {};
      if (!rStatsTimeseriesModule) rStatsTimeseriesModule = await loadRStatsArea('timeseries');
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const fit = chartType.value === 'acf'
        ? rStatsTimeseriesModule.acf(values, { type: acfType.value, naAction: naAction.value, ...lagOption })
        : rStatsTimeseriesModule.pacf(values, { naAction: naAction.value, ...lagOption });
      const correlationData = rStatsPlotModule.acfPlotData(fit);
      layers = { band: correlationData.layers.band, bars: correlationData.layers.bars };
      xLabel = correlationData.meta.xLabel;
      yLabel = chartType.value === 'acf' && acfType.value === 'covariance' ? rt.value('autocovariance') : correlationData.meta.yLabel;
      xScaleValues = correlationData.layers.bars.map((point) => Number(point.lag));
      yScaleValues = correlationData.layers.bars.map((point) => Number(point.acf)).concat(correlationData.layers.band.flatMap((point) => [Number(point.lower), Number(point.upper)]));
      needsNumericX = true;
      chartSummary.value = rt.value('observationsUsed') + ': ' + fit.nUsed;
    } else if (chartType.value === 'bar') {
      if (!xVariable.value) throw new Error(t.value('chartNeedsX'));
      // One bar per category (and group): the count, or the mean or sum of the Y column with its SD or SE (rStats.js
      // mean / sum / sd); "100 %" shows each group's share of the category.
      const settings = options.value;
      const xName = xVariable.value.name;
      const withValue = settings.barValue !== 'count';
      if (withValue && !yVariable.value) throw new Error(t.value('noNumeric'));
      const groupName = groupVariable.value && groupVariable.value.id !== xVariable.value.id ? groupVariable.value.name : null;
      const present = (value) => value !== null && value !== undefined && value !== '';
      const rows = data.filter((row) => present(row[xName]) && (!groupName || present(row[groupName])) && (!withValue || Number.isFinite(Number(row[yVariable.value.name]))));
      const api = withValue ? await loadRStats() : null;
      const categories = [...new Set(rows.map((row) => String(row[xName])))];
      const naturalOrder = (values) => [...values].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      const groupValues = [...new Set(groupName ? rows.map((row) => String(row[groupName])) : [])];
      // Groups in the column's own order (as the legend), so the bars and the legend read the same way.
      const groups = groupName ? (categoryLevels(groupVariable.value, groupValues)?.filter((level) => groupValues.includes(level)) ?? naturalOrder(groupValues)) : [null];
      let bars = [];
      for (const category of categories) {
        for (const group of groups) {
          const cell = rows.filter((row) => String(row[xName]) === category && (group === null || String(row[groupName]) === group));
          if (!cell.length) continue;
          const ys = withValue ? cell.map((row) => Number(row[yVariable.value.name])) : [];
          const value = settings.barValue === 'mean' ? api.core.mean(ys) : settings.barValue === 'sum' ? api.core.sum(ys) : cell.length;
          const sd = settings.barValue === 'mean' && settings.errorBar !== 'none' && ys.length > 1 ? api.core.sd(ys) : NaN;
          const se = sd / Math.sqrt(ys.length);
          const spread = settings.errorBar === 'ci' ? api.core.qt(1 - (1 - Number(settings.ciLevel)) / 2, ys.length - 1) * se : settings.errorBar === 'se' ? se : sd;
          bars.push({ x: category, group, y: value, n: cell.length, ...(Number.isFinite(spread) ? { lower: value - spread, upper: value + spread } : {}) });
        }
      }
      const percent = groupName && settings.barArrangement === 'percent';
      if (percent) {
        const totals = new Map(categories.map((category) => [category, bars.filter((item) => item.x === category).reduce((sum, item) => sum + item.y, 0)]));
        bars = bars.map((item) => ({ ...item, y: totals.get(item.x) ? (item.y / totals.get(item.x)) * 100 : 0 }));
      }
      // Category order: by height (largest first) or the column's own order (an ordered column's levels, else natural).
      const order = settings.barSort === 'level'
        ? (categoryLevels(xVariable.value, categories) ?? naturalOrder(categories))
        : [...categories].sort((a, b) => bars.filter((item) => item.x === b).reduce((s, item) => s + item.y, 0) - bars.filter((item) => item.x === a).reduce((s, item) => s + item.y, 0));
      layers = { bars, order: order.filter((category) => categories.includes(category)), groups };
      const optionCopy = chartOptionMessages[resultLocale.value] || chartOptionMessages.en;
      const valueName = settings.barValue === 'count' ? rt.value('count') : optionCopy['barValue.' + settings.barValue] + ': ' + (yVariable.value.label || yVariable.value.name);
      yLabel = percent ? valueName + ' (%)' : valueName;
      yScaleValues = bars.flatMap((item) => [item.y, item.lower, item.upper]).filter(Number.isFinite);
      groupField = groupName ?? undefined;
      targetRows = rows;
      targetColumns.x = asColumn(xVariable.value);
      if (groupName) targetColumns.group = asColumn(groupVariable.value);
    } else if (chartType.value === 'summary') {
      // A centre (mean or median) and an interval for each category (and group), all from rStats.js: mean, median,
      // sd, quantile, and the t quantile for the confidence interval (n − 1 degrees of freedom).
      if (!xVariable.value || !yVariable.value) throw new Error(t.value('chartNeedsX'));
      const settings = options.value;
      const xName = xVariable.value.name;
      const yName = yVariable.value.name;
      const groupName = groupVariable.value && groupVariable.value.id !== xVariable.value.id ? groupVariable.value.name : null;
      const present = (value) => value !== null && value !== undefined && value !== '';
      const rows = data.filter((row) => present(row[xName]) && Number.isFinite(Number(row[yName])) && present(row[yName]) && (!groupName || present(row[groupName])));
      if (!rows.length) throw new Error(t.value('noNumeric'));
      const api = await loadRStats();
      const naturalOrder = (values) => [...values].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      const categoryValues = [...new Set(rows.map((row) => String(row[xName])))];
      const categories = categoryLevels(xVariable.value, categoryValues)?.filter((level) => categoryValues.includes(level)) ?? naturalOrder(categoryValues);
      const groupValues = groupName ? [...new Set(rows.map((row) => String(row[groupName])))] : [];
      const groups = groupName ? (categoryLevels(groupVariable.value, groupValues)?.filter((level) => groupValues.includes(level)) ?? naturalOrder(groupValues)) : [null];
      const level = Number(settings.ciLevel);
      const points = [];
      const cells = [];
      for (const category of categories) {
        for (const group of groups) {
          const cell = rows.filter((row) => String(row[xName]) === category && (group === null || String(row[groupName]) === group));
          if (!cell.length) continue;
          const ys = cell.map((row) => Number(row[yName]));
          const centre = settings.summaryStat === 'median' ? api.core.median(ys) : api.core.mean(ys);
          let lower;
          let upper;
          if (settings.summaryInterval === 'iqr') {
            const [q1, q3] = api.core.quantile(ys, [0.25, 0.75]);
            [lower, upper] = [q1, q3];
          } else if (settings.summaryInterval !== 'none' && ys.length > 1) {
            const sd = api.core.sd(ys);
            const se = sd / Math.sqrt(ys.length);
            const half = settings.summaryInterval === 'sd' ? sd : settings.summaryInterval === 'se' ? se : api.core.qt(1 - (1 - level) / 2, ys.length - 1) * se;
            [lower, upper] = [centre - half, centre + half];
          }
          cells.push({ x: category, group, y: centre, n: ys.length, ...(Number.isFinite(lower) && Number.isFinite(upper) ? { lower, upper } : {}) });
          if (settings.summaryPoints) {
            const offsets = jitterOffsets(ys.length, 0.12);
            ys.forEach((y, index) => points.push({ x: category, group, y, offset: offsets[index] }));
          }
        }
      }
      layers = { cells, points, categories, groups };
      const optionCopy = chartOptionMessages[resultLocale.value] || chartOptionMessages.en;
      const intervalName = settings.summaryInterval === 'ci' ? Math.round(level * 100) + '% ' + optionCopy['summaryInterval.ci'] : optionCopy['summaryInterval.' + settings.summaryInterval];
      yLabel = optionCopy['summaryStat.' + settings.summaryStat] + ': ' + (yVariable.value.label || yVariable.value.name) + (settings.summaryInterval === 'none' ? '' : ' (' + intervalName + ')');
      xLabel = xVariable.value.label || xVariable.value.name;
      yScaleValues = cells.flatMap((cell) => [cell.y, cell.lower, cell.upper]).concat(points.map((point) => point.y)).filter(Number.isFinite);
      groupField = groupName ?? undefined;
      targetRows = rows;
      targetColumns.x = asColumn(xVariable.value);
      if (groupName) targetColumns.group = asColumn(groupVariable.value);
    } else if (chartType.value === 'box') {
      if (!yVariable.value) throw new Error(t.value('noNumeric'));
      // The boxes: one per group (the group column on the x axis), one per category of the X column, or — with both —
      // the groups side by side within each category. Categories and groups in the columns' own order.
      const yName = yVariable.value.name;
      const category = xVariable.value && categoricalVariables.value.some((v) => v.id === xVariable.value.id) && xVariable.value.id !== groupVariable.value?.id ? xVariable.value : null;
      const present = (value) => value !== null && value !== undefined && value !== '';
      const valid = data.filter((row) => row[yName] !== null && Number.isFinite(Number(row[yName])) && (!category || present(row[category.name])) && (!groupVariable.value || present(row[groupVariable.value.name])));
      if (!valid.length) throw new Error(t.value('chartNeedsTwoObservations'));
      if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
      const groups = groupVariable.value ? groupLevels(groupVariable.value, valid) : [];
      const categories = category ? groupLevels(category, valid) : groups.length ? groups : [rt.value('allObservations')];
      const dodged = Boolean(category && groups.length);
      const cellOf = (row) => {
        const group = groups.length ? String(row[groupVariable.value.name]) : null;
        return { x: category ? String(row[category.name]) : group ?? categories[0], group };
      };
      const cells = categories.flatMap((x) => (dodged ? groups : [category ? null : groups.length ? x : null]).map((group) => ({ x, group, key: JSON.stringify([x, group]) })))
        .map((cell) => ({ ...cell, values: valid.filter((row) => { const at = cellOf(row); return at.x === cell.x && at.group === cell.group; }).map((row) => Number(row[yName])) }))
        .filter((cell) => cell.values.length);
      const byKey = new Map(cells.map((cell) => [cell.key, cell]));
      // rStats.js computes the boxes (whiskers at 1.5 IQR, or coef 0 for minimum to maximum), notches, densities and
      // means of each cell; Studio only places the points across their box (charts/chart-layout.js).
      const settings = options.value;
      const boxData = rStatsPlotModule.boxplotData(Object.fromEntries(cells.map((cell) => [cell.key, cell.values])), { coef: settings.whisker === 'range' ? 0 : 1.5 });
      const place = (item) => { const cell = byKey.get(item.group); return { ...item, x: cell.x, group: cell.group }; };
      const boxes = boxData.layers.boxes.map(place);
      const outliers = boxData.layers.outliers.map(place);
      yScaleValues = boxes.flatMap((box) => [box.lower, box.q1, box.median, box.q3, box.upper]).concat(outliers.map((point) => point.y));
      layers = { boxes, outliers, categories, groups: groups.length ? groups : null, dodged };
      if (settings.boxPoints === 'all') {
        const half = 0.28;
        layers.points = cells.flatMap(({ x, group, values }) => {
          const offsets = settings.pointLayout === 'beeswarm' ? beeswarmOffsets(values, half) : jitterOffsets(values.length, half * settings.jitterWidth);
          return values.map((y, index) => ({ x, group, offset: offsets[index], y }));
        });
      }
      if (settings.boxMean !== 'none') {
        const api = await loadRStats();
        layers.means = cells.map(({ x, group, values }) => ({ x, group, mean: api.core.mean(values), sd: api.core.sd(values) }))
          .filter((item) => Number.isFinite(item.mean));
        if (settings.boxMean === 'meanSd') yScaleValues.push(...layers.means.filter((item) => Number.isFinite(item.sd)).flatMap((item) => [item.mean - item.sd, item.mean + item.sd]));
      }
      if (settings.violin) {
        const curves = cells.filter(({ values }) => values.length >= 2)
          .map(({ x, group, values }) => ({ x, group, curve: rStatsPlotModule.densityPlotData(values).layers.curve }));
        const peak = Math.max(...curves.flatMap(({ curve }) => curve.map((point) => point.y)), 0);
        if (peak > 0) {
          layers.violin = curves.flatMap(({ x, group, curve }) => curve.map((point) => ({ x, group, y: point.x, half: (point.y / peak) * 0.42 })));
          yScaleValues.push(...layers.violin.map((point) => point.y));
        }
      }
      groupField = groups.length ? groupVariable.value.name : undefined;
      targetRows = valid;
      if (category) targetColumns.x = asColumn(category);
      if (groups.length) targetColumns.group = asColumn(groupVariable.value);
      xLabel = category ? (category.label || category.name) : groups.length ? (groupVariable.value.label || groupVariable.value.name) : rt.value('allObservations');
    } else if (chartType.value === 'scatter') {
      if (!xVariable.value || !yVariable.value || xVariable.value.id === yVariable.value.id) throw new Error(t.value('chartNeedsTwoNumeric'));
      needsNumericX = true;
      xField = xVariable.value.name;
      yField = yVariable.value.name;
      groupField = groupVariable.value?.name;
      const valid = data.filter((row) => Number.isFinite(Number(row[xVariable.value.name])) && Number.isFinite(Number(row[yVariable.value.name])) && row[xVariable.value.name] !== null && row[yVariable.value.name] !== null);
      xScaleValues = valid.map((row) => Number(row[xVariable.value.name]));
      yScaleValues = valid.map((row) => Number(row[yVariable.value.name]));
      layers = { valid, ...(groupVariable.value ? { groups: rawGroups(valid) } : {}) };
      // Fits (rStats.js lm + predictionBandData) and smoothing curves (rStats.js lowess), for each group or for all.
      const settings = options.value;
      const byGroup = Boolean(groupVariable.value) && settings.fitByGroup;
      const fitGroups = byGroup
        ? [...new Set(valid.map((row) => row[groupVariable.value.name]).filter((value) => value !== null && value !== undefined && value !== ''))]
        : [null];
      const subsetOf = (group) => (byGroup ? valid.filter((row) => row[groupVariable.value.name] === group) : valid);
      if (settings.smooth && valid.length >= 3) {
        const api = await loadRStats();
        layers.smooth = fitGroups.flatMap((group) => {
          const subset = subsetOf(group);
          if (subset.length < 3) return [];
          const curve = api.core.lowess(subset.map((row) => Number(row[xVariable.value.name])), subset.map((row) => Number(row[yVariable.value.name])), { f: settings.smoothSpan });
          return curve.x.map((x, index) => ({ x, y: curve.y[index], ...(byGroup ? { group } : {}) }));
        });
      }
      sizeField = sizeVariable.value?.name;
      colorValueField = colorVariable.value?.name;
      if (settings.trend && valid.length >= 3) {
        if (!rStatsTestModule) rStatsTestModule = await loadRStatsArea('tests');
        if (!rStatsPlotModule) rStatsPlotModule = await loadRStatsPlot();
        const groups = fitGroups;
        const bands = [];
        for (const group of groups) {
          const subset = subsetOf(group);
          const xs = subset.map((row) => Number(row[xVariable.value.name]));
          const ys = subset.map((row) => Number(row[yVariable.value.name]));
          if (subset.length < 3 || new Set(xs).size < 2) continue;
          const fit = rStatsTestModule.lm(xs, ys);
          const min = Math.min(...xs);
          const max = Math.max(...xs);
          const grid = Array.from({ length: 80 }, (_, i) => min + (max - min) * i / 79);
          const band = rStatsPlotModule.predictionBandData(fit, grid).layers.band;
          bands.push(...band.map((point) => ({ ...point, ...(byGroup ? { group } : {}) })));
        }
        if (bands.length) layers.bands = bands;
      }
    } else if (chartType.value === 'line') {
      if (!xVariable.value || !yVariable.value || xVariable.value.id === yVariable.value.id) throw new Error(t.value('chartNeedsTwoNumeric'));
      needsNumericX = true;
      xField = xVariable.value.name;
      yField = yVariable.value.name;
      groupField = groupVariable.value?.name;
      const valid = data.filter((row) => Number.isFinite(Number(row[xVariable.value.name])) && Number.isFinite(Number(row[yVariable.value.name])) && row[xVariable.value.name] !== null && row[yVariable.value.name] !== null);
      xScaleValues = valid.map((row) => Number(row[xVariable.value.name]));
      yScaleValues = valid.map((row) => Number(row[yVariable.value.name]));
      layers = { valid, ...(groupVariable.value ? { groups: rawGroups(valid) } : {}) };
    }
    const validateScale = (values, scale, axis) => {
      if (scale === 'log' && values.some((value) => Number.isFinite(value) && value <= 0)) throw new Error(t.value('chartLogScalePositive').replace('{axis}', axis));
    };
    if (!['roc', 'acf', 'pacf', 'ccf'].includes(chartType.value)) {
      // A horizontal chart's values are on the horizontal axis.
      validateScale(xScaleValues, horizontal.value ? 'linear' : options.value.xScale, t.value('xAxis'));
      validateScale(yScaleValues, horizontal.value ? options.value.xScale : options.value.yScale, horizontal.value ? t.value('xAxis') : t.value('yAxis'));
    }
    const fixedLinear = ['roc', 'acf', 'pacf', 'ccf'].includes(chartType.value);
    const extent = (values) => values.filter(Number.isFinite);
    return {
      kind: chartType.value,
      xLabel,
      yLabel,
      needsNumericX,
      xScaleType: fixedLinear ? 'linear' : options.value.xScale,
      yScaleType: fixedLinear ? 'linear' : options.value.yScale,
      xField,
      yField,
      groupField,
      sizeField,
      colorValueField,
      colorLabel: colorVariable.value ? colorVariable.value.label || colorVariable.value.name : undefined,
      layers,
      rows: targetRows,
      columns: targetColumns,
      firstEdge,
      // For the panels' shared axes.
      xExtent: needsNumericX ? [Math.min(...extent(xScaleValues)), Math.max(...extent(xScaleValues))] : [],
      yExtent: extent(yScaleValues).length ? [Math.min(...extent(yScaleValues)), Math.max(...extent(yScaleValues))] : [],
      zeroBased: ['histogram', 'bar', 'acf', 'pacf', 'ccf'].includes(chartType.value) || (chartType.value === 'summary' && options.value.summaryElement === 'bar'),
    };
  }
}

watch(() => [props.dataset.revision, props.dataset.variables.map((v) => v.id + ':' + v.type + ':' + v.role).join('|'), chartType.value, xVariableId.value, yVariableId.value, groupVariableId.value, options.value.xScale, options.value.yScale, options.value.trend, options.value.normalReference, options.value.boxPoints, options.value.pointLayout, options.value.jitterWidth, options.value.boxMean, options.value.whisker, options.value.violin, options.value.breaks, options.value.binCount, options.value.binWidth, options.value.binStart, options.value.yValue, options.value.cumulative, options.value.normalCurve, options.value.densityCurve, options.value.smooth, options.value.smoothSpan, options.value.fitByGroup, options.value.sizeBy, options.value.colorBy, options.value.barValue, options.value.errorBar, options.value.barArrangement, options.value.barSort, options.value.ciLevel, options.value.summaryStat, options.value.summaryInterval, options.value.summaryPoints, options.value.facetBy, options.value.orientation, positiveLevel.value, rocDirection.value, acfType.value, naAction.value, lagMax.value, props.locale, resultLocale.value], computeChart);
onMounted(computeChart);
onBeforeUnmount(() => { computeVersion += 1; });
</script>

<template>
  <section class="chart-builder" aria-labelledby="chart-builder-title" :data-chart-status="chartStatus">
    <div class="chart-builder-heading">
      <div><h2 id="chart-builder-title">{{ typeLabel(chartType) }}</h2></div>
    </div>
    <div class="chart-builder-body">
      <div ref="figureElement" class="chart-builder-figure" :class="{ 'chart-builder-figure--sticky': stickyFigure }" :style="{ '--chart-sticky-top': stickyTop + 'px' }">
        <div class="chart-controls">
          <!-- The type picker sits in the centre heading, right of the view switch (as the analysis picker). -->
          <Teleport v-if="typePicker" to="#centre-nav-picker" defer><AnalysisPicker v-model:search="typeSearch" :section="chartType" :groups="typeGroups" :locale="locale" :t="t" id-prefix="chart-type-picker" class-prefix="chart-type-picker"
            :texts="{ title: typeCopy.title, search: typeCopy.search, empty: typeCopy.empty }" :item-label="typeLabel" :item-note="typeNote" :current-label="typeLabel(chartType)" @select="(kind) => { chartType = kind; }" /></Teleport>
          <ChartColumnField v-if="chartType !== 'box'" id="chart-x" v-model="xVariableId" :label="t(chartType === 'roc' ? 'rocOutcome' : chartType === 'ccf' ? 'seriesX' : ['acf','pacf'].includes(chartType) ? 'seriesVariable' : 'xAxis')" :variables="(['bar', 'summary'].includes(chartType) ? barVariables : chartType === 'roc' ? categoricalVariables : numericVariables)" :dataset="dataset" :locale="locale" />
          <ChartColumnField v-if="chartType === 'box'" id="chart-x" v-model="xVariableId" :label="t('xAxis')" :variables="categoricalVariables" :dataset="dataset" :locale="locale" :empty="t('none')" />
          <ChartColumnField v-if="['scatter','line','box','roc','ccf','summary'].includes(chartType) || (chartType === 'bar' && options.barValue !== 'count')" id="chart-y" v-model="yVariableId" :label="t(chartType === 'roc' ? 'rocPredictor' : chartType === 'ccf' ? 'seriesY' : 'yAxis')" :variables="numericVariables" :dataset="dataset" :locale="locale" />
          <ChartColumnField v-if="GROUP_KINDS.includes(chartType)" id="chart-group" v-model="groupVariableId" :label="t('groupBy')" :variables="categoricalVariables" :dataset="dataset" :locale="locale" :empty="t('none')" />
          <div v-if="['acf','pacf','ccf'].includes(chartType)" class="chart-control-tip"><label><span>{{ t('lagMax') }}</span><input v-model.number="lagMax" type="number" min="1" :max="Math.max(1, dataset.rows.length - 1)" :placeholder="t('automatic')"></label><SettingTip name="chart.lag" :label="t('lagMax')" :locale="locale" /></div>
          <div v-if="['acf','ccf'].includes(chartType)" class="chart-control-tip"><label><span>{{ t(chartType === 'ccf' ? 'ccfType' : 'acfType') }}</span><select v-model="acfType"><option value="correlation">{{ t('correlation') }}</option><option value="covariance">{{ t(chartType === 'ccf' ? 'crossCovariance' : 'autocovariance') }}</option></select></label><SettingTip name="chart.acfType" :label="t(chartType === 'ccf' ? 'ccfType' : 'acfType')" :locale="locale" /></div>
          <div v-if="['acf','pacf','ccf'].includes(chartType)" class="chart-control-tip"><label><span>{{ t('missingValues') }}</span><select v-model="naAction"><option value="fail">{{ t('missingFail') }}</option><option value="pass">{{ t('missingPairwise') }}</option></select></label><SettingTip name="chart.missing" :label="t('missingValues')" :locale="locale" /></div>
          <div v-if="chartType === 'roc' && responseLevels.length" class="chart-control-tip"><label><span>{{ t('positiveClass') }}</span><select v-model="positiveLevel"><option v-for="level in responseLevels" :key="level" :value="level">{{ level }}</option></select></label><SettingTip name="chart.positive" :label="t('positiveClass')" :locale="locale" /></div>
          <div v-if="chartType === 'roc'" class="chart-control-tip"><label><span>{{ t('rocDirection') }}</span><select v-model="rocDirection"><option value="auto">{{ t('directionAuto') }}</option><option value="higher">{{ t('casesHigher') }}</option><option value="lower">{{ t('casesLower') }}</option></select></label><SettingTip name="chart.direction" :label="t('rocDirection')" :locale="locale" /></div>
        </div>
        <ResultLanguageToggle class="chart-result-language" />
        <p v-if="chartSummary" class="chart-summary">{{ chartSummary }}</p>
        <div v-if="chartPanels.length" class="chart-panels" :style="{ gridTemplateColumns: 'repeat(' + panelColumns + ', minmax(0, 1fr))' }">
          <figure v-for="panel in chartPanels" :key="panel.level" class="chart-panel">
            <figcaption>{{ (facetVariable?.label || facetVariable?.name) + ': ' + panel.level }}</figcaption>
            <PlotChart v-if="panel.payload" :brush="brushable" :context-menu="contextMenuOn ? contextMenuFor(panel.payload) : null" @brush="(range) => onBrush(panel.payload, range)" :spec="panelSpec(panel)" :title="chartTitle + ' — ' + panel.level" :export-size="exportSize" :table="tableFor(panel.payload)" :locale="locale" :height="260" host-class="chart-plot" filename="rstats-studio-chart" />
            <p v-else class="chart-error">{{ panel.error }}</p>
          </figure>
        </div>
        <PlotChart v-else-if="chartPayload" :brush="brushable" :context-menu="contextMenuOn ? contextMenuFor(chartPayload) : null" @brush="(range) => onBrush(chartPayload, range)" :aria-busy="chartStatus==='loading'" :spec="chartSpec" :title="chartTitle" :export-size="exportSize" :table="chartTable" :locale="locale" :height="chartHeight" host-class="chart-plot" filename="rstats-studio-chart" />
      </div>
      <ChartOptionsPanel :dataset="dataset" v-model="options" :context="optionContext" :locale="locale" :t="t" />
    </div>
    <p v-if="brushedCount !== null" class="chart-brush-status" role="status">{{ optionCopy[markedBy === 'brush' ? 'brushed' : brushedCount === 1 ? 'markedOne' : 'marked'].replace('{n}', brushedCount) }}
      <button type="button" class="ui-button ui-button--text" @click="clearBrush">{{ optionCopy[markedBy === 'brush' ? 'brushClear' : 'context.clear'] }}</button></p>
    <p v-else-if="contextMenuOn && chartPayload" class="chart-hint">{{ (brushable ? optionCopy.brushHint + ' ' : '') + optionCopy.contextHint }}</p>
    <p v-if="chartError" class="chart-error" role="alert">{{ chartError }}</p>
    <p v-else class="chart-hint">{{ ['acf','pacf','ccf'].includes(chartType) ? t('timeOrderHint') : t('chartHint') }}</p>
  </section>
</template>
