// The chart builder's types in the type picker (components/ChartTypeBrowser.vue): groups by what the chart shows, and
// what each type needs from the data. A type may sit in more than one group.
import { CHART_KINDS } from './chart-kinds.js';

export const CHART_TYPE_GROUPS = [
  { id: 'distribution', icon: '∿', kinds: ['histogram', 'density', 'ecdf', 'qq', 'box', 'ridgeline', 'pyramid', 'histogram3d'] },
  { id: 'compare', icon: '▥', kinds: ['summary', 'bar', 'box', 'dumbbell', 'waterfall', 'heatmap'] },
  { id: 'part', icon: '◔', kinds: ['bar', 'pie', 'pareto', 'treemap', 'mosaic', 'funnel'] },
  { id: 'relation', icon: '⋰', kinds: ['scatter', 'bubble', 'line', 'contour', 'heatmap', 'parallel', 'scatter3d'] },
  { id: 'flow', icon: '⇶', kinds: ['sankey', 'alluvial', 'chord', 'venn'] },
  { id: 'medical', icon: '✚', kinds: ['consort', 'balance', 'datecount', 'swimmer', 'waterfall', 'pyramid'] },
  { id: 'time', icon: '↗', kinds: ['timeline', 'datecount', 'line', 'acf', 'pacf', 'ccf'] },
  { id: 'diagnostic', icon: '✓', kinds: ['roc', 'qq'] },
];

/** The app messages' key of each type's name (the chart titles used them already). */
export const CHART_TYPE_LABELS = {
  histogram: 'histogram', density: 'densityPlot', ecdf: 'ecdfPlot', qq: 'qqPlot', bar: 'barChart', box: 'boxplot',
  scatter: 'scatterplot', line: 'lineChart', roc: 'rocPlot', acf: 'acfPlot', pacf: 'pacfPlot', ccf: 'ccfPlot',
};

/** The columns the types without an entry in charts/chart-kinds.js cannot do without. */
const BASIC_NEEDS = {
  histogram: { numeric: 1 }, density: { numeric: 1 }, ecdf: { numeric: 1 }, qq: { numeric: 1 }, box: { numeric: 1 }, bar: { any: 1 },
  summary: { category: 1, numeric: 1 }, scatter: { numeric: 2 }, line: { numeric: 2 }, roc: { category: 1, numeric: 1 },
  acf: { numeric: 1 }, pacf: { numeric: 1 }, ccf: { numeric: 2 },
};
/** Needed besides the slots: the size of the bubbles is a setting. */
const MORE_NEEDS = { bubble: { numeric: 1 } };

/**
 * The columns a type needs that the data does not have: [[kind of column, how many are needed]], empty when it can be drawn.
 * @param columns how many the data has: { numeric, category, any, time }
 */
export function missingColumns(kind, columns) {
  const needs = { ...(BASIC_NEEDS[kind] ?? MORE_NEEDS[kind]) };
  for (const slot of Object.values(CHART_KINDS[kind]?.slots ?? {})) {
    const count = slot.optional ? 0 : slot.min ?? 1;
    if (count) needs[slot.kind] = (needs[slot.kind] ?? 0) + count;
  }
  return Object.entries(needs).filter(([column, n]) => (columns[column] ?? 0) < n);
}
