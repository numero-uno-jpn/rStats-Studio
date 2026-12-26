// The pairs grid's settings (components/PairsGrid.vue, docs/UI_SPECIFICATION.ja.md §30), in the same form as the chart
// builder's (charts/chart-options.js) so that ChartOptionsPanel draws them. The words are the chart builder's
// (chartOptionMessages) where a field means the same; the grid's own are pairs* keys. `context.kinds` lists the
// figure kinds in the grid (scatter, box, heatmap, histogram, bars), so that fields for absent kinds are not shown.
import { PALETTE_IDS } from './palettes.js';

const has = (kind) => ({ kinds = [] }) => kinds.includes(kind);

export const PAIRS_DRAWING_OPTIONS = [
  { key: 'method', type: 'select', default: 'pearson', choices: ['pearson', 'spearman', 'kendall'], label: 'pairsMethod', when: has('scatter') },
  { key: 'trend', type: 'checkbox', default: false, appLabel: 'showLinearFit', when: has('scatter') },
  { key: 'band', type: 'checkbox', default: true, label: 'band', when: (context, options) => has('scatter')(context) && options?.trend },
  { key: 'smooth', type: 'checkbox', default: false, label: 'smooth', when: has('scatter') },
  { key: 'smoothSpan', type: 'range', default: 0.65, min: 0.1, max: 1, step: 0.05, label: 'smoothSpan', when: (context, options) => has('scatter')(context) && options?.smooth },
  { key: 'boxPoints', type: 'select', default: 'outliers', choices: ['outliers', 'all', 'none'], label: 'boxPoints', when: has('box') },
  { key: 'boxMean', type: 'select', default: 'none', choices: ['none', 'mean'], label: 'boxMean', when: has('box') },
  { key: 'whisker', type: 'select', default: 'iqr', choices: ['iqr', 'range'], label: 'whisker', when: has('box') },
  { key: 'heatmapValue', type: 'select', default: 'count', choices: ['count', 'percent'], label: 'pairsHeatmap', when: has('heatmap') },
  { key: 'summary', type: 'checkbox', default: false, label: 'pairsSummary' },
  { key: 'breaks', type: 'select', default: 'Sturges', choices: ['Sturges', 'Scott', 'FD'], label: 'breaks', when: has('histogram') },
  { key: 'normalCurve', type: 'checkbox', default: false, label: 'normalCurve', when: has('histogram') },
  { key: 'densityCurve', type: 'checkbox', default: false, label: 'densityCurve', when: has('histogram') },
];

export const PAIRS_APPEARANCE_OPTIONS = [
  { key: 'palette', type: 'palette', default: 'theme', choices: PALETTE_IDS, label: 'palette' },
  { key: 'paletteOrder', type: 'internal', default: null },
  { key: 'gradientBase', type: 'internal', default: null },
  { key: 'cellSize', type: 'range', default: 150, min: 120, max: 260, step: 10, label: 'pairsCellSize' },
  { key: 'pointSize', type: 'range', default: 2, min: 1, max: 6, step: 0.5, label: 'pointSize', when: (context) => has('scatter')(context) || has('box')(context) },
  { key: 'opacity', type: 'range', default: 0.6, min: 0.1, max: 1, step: 0.05, label: 'opacity' },
  { key: 'fontSize', type: 'range', default: 10, min: 8, max: 16, step: 1, label: 'fontSize' },
  { key: 'grid', type: 'checkbox', default: false, label: 'grid' },
];

const ALL = [...PAIRS_DRAWING_OPTIONS, ...PAIRS_APPEARANCE_OPTIONS];

export function defaultPairsOptions() {
  return Object.fromEntries(ALL.map((field) => [field.key, field.default]));
}

/** The saved settings that are still valid (as normalizeChartOptions). */
export function normalizePairsOptions(saved) {
  const options = defaultPairsOptions();
  for (const field of ALL) {
    const value = saved?.[field.key];
    if (value === undefined) continue;
    if ((field.type === 'select' || field.type === 'palette') && !field.choices.includes(value)) continue;
    if (field.key === 'paletteOrder' && value !== null && !(Array.isArray(value) && value.every(Number.isInteger))) continue;
    if (field.key === 'gradientBase' && value !== null && !/^#[0-9a-f]{6}$/i.test(String(value))) continue;
    if (field.type === 'checkbox' && typeof value !== 'boolean') continue;
    if (field.type === 'range' && (!Number.isFinite(value) || value < field.min || value > field.max)) continue;
    options[field.key] = value;
  }
  return options;
}

export function pairsOptionSections(context, options = defaultPairsOptions()) {
  const applies = (field) => field.type !== 'internal' && (!field.when || field.when(context, options));
  return [
    { id: 'drawing', fields: PAIRS_DRAWING_OPTIONS.filter(applies) },
    { id: 'appearance', fields: PAIRS_APPEARANCE_OPTIONS.filter(applies) },
  ].filter((section) => section.fields.length);
}
