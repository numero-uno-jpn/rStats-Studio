// The chart builder's types in the type picker (components/AnalysisPicker.vue with the chart texts): groups by what
// the chart shows, each type with what it needs from the data (chartTypeMessages, i18n/app-copy.js). A type may sit
// in more than one group.

export const CHART_TYPE_GROUPS = [
  { id: 'distribution', icon: '∿', kinds: ['histogram', 'density', 'ecdf', 'qq', 'box', 'ridgeline', 'pyramid', 'histogram3d'] },
  { id: 'compare', icon: '▥', kinds: ['summary', 'bar', 'box', 'dumbbell', 'waterfall', 'heatmap'] },
  { id: 'part', icon: '◔', kinds: ['bar', 'pie', 'pareto', 'treemap', 'mosaic', 'funnel'] },
  { id: 'relation', icon: '⋰', kinds: ['scatter', 'bubble', 'line', 'contour', 'heatmap', 'parallel', 'scatter3d'] },
  { id: 'flow', icon: '⇶', kinds: ['sankey', 'alluvial', 'chord', 'venn'] },
  { id: 'medical', icon: '✚', kinds: ['consort', 'datecount', 'swimmer', 'waterfall', 'pyramid'] },
  { id: 'time', icon: '↗', kinds: ['timeline', 'datecount', 'line', 'acf', 'pacf', 'ccf'] },
  { id: 'diagnostic', icon: '✓', kinds: ['roc', 'qq'] },
];

/** The app messages' key of each type's name (the chart titles used them already). */
export const CHART_TYPE_LABELS = {
  histogram: 'histogram', density: 'densityPlot', ecdf: 'ecdfPlot', qq: 'qqPlot', bar: 'barChart', box: 'boxplot',
  scatter: 'scatterplot', line: 'lineChart', roc: 'rocPlot', acf: 'acfPlot', pacf: 'pacfPlot', ccf: 'ccfPlot',
};

/** The groups for the picker, keeping the types whose name or note contains the search words. */
export function chartTypeGroups({ search = '', label, note, groupLabel }) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (kind) => !words.length || words.every((word) => `${label(kind)} ${note(kind)}`.toLowerCase().includes(word));
  return CHART_TYPE_GROUPS
    .map((group) => ({ id: group.id, icon: group.icon, label: groupLabel(group.id), methods: group.kinds.filter(matches).map((id) => ({ id })) }))
    .filter((group) => group.methods.length);
}
