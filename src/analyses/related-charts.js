// "Charts for this result": types of the chart tool that suit the columns an analysis used and are not among its figures.
import { createAnalysisDependencies } from '../services/analysis-dependencies.js';
import { isGrouping } from '../charts/chart-columns.js';

const SUITED = ['anova', 'contingency', 'correlation', 'descriptives', 'frequencies', 'glm', 'multivariate', 'nonparametric', 'regression', 'ttests'];
const MOST = 3;

/** The ids of the columns of the analysis itself (the row filter's are not among them), in the order of its settings. */
function usedColumns(record) {
  const state = record.options?.generatedForms?.[record.section];
  if (state) return [...Object.values(state.slots ?? {}), ...Object.values(state.values ?? {}).map((item) => item?.columns ?? item?.column)].flat().filter((id) => typeof id === 'string');
  if (record.section.startsWith('rs:')) return [];
  return createAnalysisDependencies({ section: record.section, options: record.options, dataset: record.inputSnapshot?.dataset }).columnIds;
}

/** @param variables, rows of the present data @returns [{ kind, x, y, group (ids), options }], at most three */
export function relatedCharts(record, figures, variables, rows) {
  // Series, meta-analyses, … have columns whose rows are no cases to compare.
  if (!SUITED.includes(record.section) && !figures.some(({ source }) => source)) return [];
  const chosen = [...new Set(usedColumns(record))].map((id) => variables.find((item) => item.id === id)).filter((item) => item && item.role !== 'id');
  const isCategory = ({ type, role }) => ['nominal', 'ordinal'].includes(role) || ['factor', 'text'].includes(type);
  const numeric = chosen.filter((item) => !isCategory(item) && ['number', 'integer'].includes(item.type)).map(({ id }) => id);
  const groups = chosen.filter((item) => isCategory(item) && isGrouping(item, rows)).map(({ id }) => id);
  const [a, b] = numeric;
  const [group = '', second] = groups;
  const list = (kind, columns, more = {}) => ({ kind, x: '', y: '', group: '', ...more, options: { columns } });
  const found = [];
  if (figures.some(({ id }) => id === 'paired') && numeric.length === 2) found.push({ kind: 'dumbbell', x: a, y: b, group });
  if (numeric.length === 1 && group) {
    found.push({ kind: 'ridgeline', x: a, y: '', group }, { kind: 'summary', x: group, y: a, group: second ?? '' }, { kind: 'box', x: '', y: a, group }, { kind: 'density', x: a, y: '', group });
    if (second) found.unshift({ kind: 'heatmap', x: group, y: a, group: second, options: { heatStat: 'mean' } });
  } else if (numeric.length > 1) {
    found.push({ kind: 'scatter', x: b, y: a, group });
    if (numeric.length > 2) found.push(list('scatter3d', numeric.slice(0, 3), { group }), list('parallel', numeric.slice(0, 12), { group }));
    found.push({ kind: 'contour', x: b, y: a, group: '' });
  } else if (groups.length > 1) {
    found.push({ kind: 'heatmap', x: group, y: '', group: second }, { kind: 'mosaic', x: group, y: '', group: second }, list('alluvial', groups.slice(0, 6)), list('treemap', groups.slice(0, 4)));
  } else if (group) {
    found.push({ kind: 'pie', x: group, y: '', group: '' }, { kind: 'pareto', x: group, y: '', group: '' }, { kind: 'bar', x: group, y: '', group: '' });
  } else if (a) {
    found.push({ kind: 'density', x: a, y: '', group: '' }, { kind: 'box', x: '', y: a, group: '' }, { kind: 'ecdf', x: a, y: '', group: '' });
  }
  const shown = new Set(figures.map(({ kind }) => kind));
  return found.filter(({ kind }) => !shown.has(kind)).slice(0, MOST).map((chart) => ({ options: {}, ...chart }));
}
