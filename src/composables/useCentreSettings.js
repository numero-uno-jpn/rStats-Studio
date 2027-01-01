import { ref, watch } from 'vue';
import { normalizeChartOptions } from '../charts/chart-options.js';
import { CHART_TYPE_GROUPS } from '../charts/chart-types.js';
import { TOOL_SETTINGS } from '../data/chart-examples.js';
import { MAX_REPORT_ITEMS, reportItem } from '../services/report-items.js';
import { tabSetting } from '../services/tab-settings.js';
import { normalizeTableOne, readTableOne, writeTableOne } from '../services/table-one-settings.js';

export const CHART_OPTIONS_KEY = 'rStatsStudioChartOptions';
const clone = (value) => JSON.parse(JSON.stringify(value));
const isKind = (kind) => CHART_TYPE_GROUPS.some(({ kinds }) => kinds.includes(kind));
const idOf = (value) => (typeof value === 'string' ? value : '');

/** A chart of a project as a request of the chart builder; null for one it does not know. */
export function chartRequestOf(chart) {
  if (!isKind(chart?.kind)) return null;
  const tool = Object.fromEntries(Object.entries(TOOL_SETTINGS).map(([key, initial]) => [key, ['string', 'number'].includes(typeof chart.tool?.[key]) ? chart.tool[key] : initial]));
  return { kind: chart.kind, x: idOf(chart.x), y: idOf(chart.y), group: idOf(chart.group), options: normalizeChartOptions(chart.options), tool };
}

/**
 * What belongs to the work besides the data and the analyses: the settings of Table 1, the chart that was open last, and the
 * tables and figures put aside for reports (docs/UI_SPECIFICATION.ja.md §103). `centreEdits` counts the changes that are to be
 * saved; the chart is saved with them, but is no change by itself: it chooses columns as soon as it is opened.
 */
export function useCentreSettings({ chartRequest, chartView, dataset, section }) {
  const reportItems = ref([]);
  const centreEdits = ref(0);
  const tableOneVersion = ref(0); // the settings were replaced from outside its screen
  let chartDataset = null;

  function keepTableOne(id, settings) {
    if (writeTableOne(id, settings)) centreEdits.value += 1;
  }
  function keepChart(view) {
    chartView.value = view;
    chartDataset = dataset.value.id;
  }
  // Other data under the open chart: it is of them from then on, also where its own choices stay the same.
  watch(() => dataset.value.id, (id) => { if (section.value === 'chart') chartDataset = id; });
  /** The chart that was open last, when it is of the present data. */
  const lastChart = () => (chartView.value && chartDataset === dataset.value.id ? chartView.value : null);
  function currentViews() {
    const chart = lastChart();
    // The builder keeps the settings of every type; those of the chart go with it.
    const options = chart && { ...tabSetting(CHART_OPTIONS_KEY, () => JSON.parse(localStorage.getItem(CHART_OPTIONS_KEY) || '{}'))[chart.kind], ...chart.options };
    // Without a Table 1 made yet, none is written: opened again, what the browser remembers is not replaced by an empty one.
    const tableOne = readTableOne(dataset.value.id);
    return clone({ ...(JSON.stringify(tableOne) === JSON.stringify(normalizeTableOne()) ? {} : { tableOne }), ...(chart ? { chart: { ...chart, options: normalizeChartOptions(options) } } : {}) });
  }
  /** After the data of the project are there. Without `views` (an earlier version): what this browser remembers stays. */
  function applyViews({ views, reportItems: items }) {
    reportItems.value = Array.isArray(items) ? items : [];
    if (views?.tableOne) {
      writeTableOne(dataset.value.id, normalizeTableOne(views.tableOne));
      tableOneVersion.value += 1;
    }
    if (!views) return;
    const chart = chartRequestOf(views.chart);
    chartRequest.value = chart;
    keepChart(chart);
  }

  /** A table or figure as a screen gives it (services/report-items.js); false when there are too many. */
  function addReportItem(made) {
    if (reportItems.value.length >= MAX_REPORT_ITEMS) return false;
    reportItems.value = [...reportItems.value, reportItem(made, dataset.value)];
    return true;
  }
  const removeReportItem = (id) => { reportItems.value = reportItems.value.filter((item) => item.id !== id); };

  return { addReportItem, applyViews, centreEdits, currentViews, keepChart, keepTableOne, lastChart, removeReportItem, reportItems, tableOneVersion };
}
