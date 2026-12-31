// The settings of the chart builder (components/ChartBuilder.vue), as definitions the settings panel is drawn from
// (components/ChartOptionsPanel.vue): "how to draw" for each chart type and "appearance" common to every type.
// Each field: key, type ('text' | 'number' | 'range' | 'select' | 'checkbox' | 'column': a numeric column of the data,
// from context.numericColumns | 'categoryColumn': from context.categoryColumns | 'anyColumn': any column | 'groupLevel':
// a value of the group column, from context.groupLevels | 'level': a confidence level between 0 and 1, kept as text | 'columnLevel': a value of the listed column `column`), default, choices or min/max/step,
// `label` (a key of chartOptionMessages, i18n/app-copy.js; or of the app messages with `appLabel`), and `when`
// ({ kind, hasGroup, numericX, numericY }, settings) => whether it applies (numericY is false only for a horizontal
// chart, whose vertical axis holds the categories). Statistics never come from here: the values only choose what
// rStats.js computes (a fit line, a reference curve) and how the result is drawn.

import { CHART_KINDS, CHART_KIND_FIELDS } from './chart-kinds.js';
import { PALETTE_IDS } from './palettes.js';

const SCALES = ['linear', 'log', 'sqrt', 'symlog'];
const FIXED_LINEAR = ['roc', 'acf', 'pacf', 'ccf', ...Object.keys(CHART_KINDS)];
const withAxes = ({ plain }) => !plain;
const withGrid = ({ plain, turns }) => !plain || turns;
const fromData = ({ manual }) => !manual;
const WITH_POINTS = ['qq', 'scatter', 'line', 'box', 'roc', 'dumbbell', 'pareto', 'contour', 'swimmer', 'timeline', 'scatter3d'];
// The chart types whose data are drawn as points (their shape is a setting).
const WITH_SHAPES = ['qq', 'scatter', 'line', 'box', 'summary', 'timeline'];
const WITH_LINES = ['density', 'ecdf', 'qq', 'roc', 'scatter', 'line', 'acf', 'pacf', 'ccf', 'ridgeline', 'dumbbell', 'pareto', 'contour', 'parallel', 'venn', 'timeline'];

const box = ({ kind }) => kind === 'box';
const allPoints = (context, options) => box(context) && options?.boxPoints === 'all';

const histogram = ({ kind }) => kind === 'histogram';
const cells = ({ kind }) => ['histogram', 'histogram3d'].includes(kind);
const bar = ({ kind }) => kind === 'bar';
const summary = ({ kind }) => kind === 'summary';

// Around a median: the SD, the SE and the confidence interval are those of the mean.
const MEDIAN_INTERVALS = ['none', 'iqr'];

/** "How to draw": the settings of one chart type. */
export const DRAWING_OPTIONS = [
  { key: 'orientation', type: 'select', default: 'vertical', choices: ['vertical', 'horizontal'], label: 'orientation', when: ({ kind }) => ['bar', 'box', 'summary'].includes(kind) },
  { key: 'summaryStat', type: 'select', default: 'mean', choices: ['mean', 'median'], label: 'summaryStat', when: summary },
  { key: 'summaryElement', type: 'select', default: 'point', choices: ['point', 'line', 'bar'], label: 'summaryElement', when: summary },
  { key: 'summaryInterval', type: 'select', default: 'ci', choices: ['none', 'sd', 'se', 'ci', 'iqr'], choicesFor: (options) => (options?.summaryStat === 'median' ? MEDIAN_INTERVALS : null), label: 'summaryInterval', when: summary },
  // For a figure of a result whose numbers are given (charts/intervals.js).
  { key: 'showInterval', type: 'checkbox', default: true, label: 'showInterval', when: ({ intervals }) => Boolean(intervals) },
  { key: 'ciLevel', type: 'level', default: '0.95', label: 'meanCiLevel', when: (context, options) => (summary(context) && options?.summaryInterval === 'ci') || (bar(context) && options?.errorBar === 'ci') },
  { key: 'summaryPoints', type: 'checkbox', default: false, label: 'summaryPoints', when: summary },
  { key: 'dodge', type: 'range', default: 0.15, min: 0, max: 0.4, step: 0.05, label: 'dodge', when: (context) => summary(context) && context.hasGroup },
  { key: 'barValue', type: 'select', default: 'count', choices: ['count', 'mean', 'sum'], label: 'barValue', when: bar },
  { key: 'errorBar', type: 'select', default: 'none', choices: ['none', 'sd', 'se', 'ci'], label: 'errorBar', when: (context, options) => bar(context) && options?.barValue === 'mean' },
  { key: 'barArrangement', type: 'select', default: 'dodge', choices: ['dodge', 'stack', 'percent'], label: 'barArrangement', when: (context) => bar(context) && context.hasGroup },
  { key: 'barSort', type: 'select', default: 'value', choices: ['value', 'level'], label: 'barSort', when: bar },
  { key: 'barLabels', type: 'checkbox', default: false, label: 'barLabels', when: bar },
  { key: 'breaks', type: 'select', default: 'Sturges', choices: ['Sturges', 'Scott', 'FD', 'count', 'width'], label: 'breaks', when: cells },
  { key: 'binCount', type: 'number', default: 20, label: 'binCount', when: (context, options) => cells(context) && options?.breaks === 'count' },
  { key: 'binWidth', type: 'number', default: null, label: 'binWidth', when: (context, options) => cells(context) && options?.breaks === 'width' },
  { key: 'binStart', type: 'number', default: null, label: 'binStart', when: (context, options) => cells(context) && options?.breaks === 'width' },
  { key: 'yValue', type: 'select', default: 'count', choices: ['count', 'proportion', 'density'], label: 'yValue', when: histogram },
  { key: 'cumulative', type: 'checkbox', default: false, label: 'cumulative', when: (context, options) => histogram(context) && options?.yValue !== 'density' },
  { key: 'arrangement', type: 'select', default: 'overlay', choices: ['overlay', 'stack', 'dodge'], label: 'arrangement', when: (context) => histogram(context) && context.hasGroup },
  { key: 'normalCurve', type: 'checkbox', default: false, label: 'normalCurve', when: histogram },
  { key: 'densityCurve', type: 'checkbox', default: false, label: 'densityCurve', when: (context, options) => histogram(context) && !options?.cumulative },
  { key: 'boxPoints', type: 'select', default: 'outliers', choices: ['outliers', 'all', 'none'], label: 'boxPoints', when: box },
  { key: 'pointLayout', type: 'select', default: 'jitter', choices: ['jitter', 'beeswarm'], label: 'pointLayout', when: allPoints },
  { key: 'jitterWidth', type: 'range', default: 0.6, min: 0.1, max: 1, step: 0.05, label: 'jitterWidth', when: (context, options) => allPoints(context, options) && options.pointLayout === 'jitter' },
  { key: 'boxMean', type: 'select', default: 'none', choices: ['none', 'mean', 'meanSd'], label: 'boxMean', when: box },
  { key: 'whisker', type: 'select', default: 'iqr', choices: ['iqr', 'range'], label: 'whisker', when: box },
  { key: 'notch', type: 'checkbox', default: false, label: 'notch', when: box },
  { key: 'violin', type: 'checkbox', default: false, label: 'violin', when: box },
  { key: 'trend', type: 'checkbox', default: false, appLabel: 'showLinearFit', when: ({ kind }) => kind === 'scatter' },
  { key: 'trendMethod', type: 'select', default: 'ols', choices: ['ols', 'orthogonal', 'deming', 'passing'], label: 'trendMethod', when: ({ kind }, options) => kind === 'scatter' && options?.trend },
  { key: 'demingRatio', type: 'number', default: 1, min: 0.01, max: 100, step: 0.1, label: 'demingRatio', when: ({ kind }, options) => kind === 'scatter' && options?.trend && options.trendMethod === 'deming' },
  { key: 'trendEquation', type: 'checkbox', default: false, label: 'trendEquation', when: ({ kind }, options) => kind === 'scatter' && options?.trend },
  { key: 'band', type: 'checkbox', default: true, label: 'band', when: ({ kind }, options) => kind === 'scatter' && options?.trend && options.trendMethod === 'ols' },
  { key: 'predictionBand', type: 'checkbox', default: false, label: 'predictionBand', when: ({ kind }, options) => kind === 'scatter' && options?.trend && options.trendMethod === 'ols' },
  { key: 'bandLevel', type: 'level', default: '0.95', label: 'ciLevel', when: ({ kind }, options) => kind === 'scatter' && options?.trend && options.trendMethod === 'ols' && (options.band || options.predictionBand) },
  { key: 'smooth', type: 'checkbox', default: false, label: 'smooth', when: ({ kind }) => kind === 'scatter' },
  { key: 'smoothSpan', type: 'range', default: 0.65, min: 0.1, max: 1, step: 0.05, label: 'smoothSpan', when: ({ kind }, options) => kind === 'scatter' && options?.smooth },
  { key: 'fitByGroup', type: 'checkbox', default: true, label: 'fitByGroup', when: ({ kind, hasGroup }, options) => hasGroup && ((kind === 'scatter' && (options?.trend || options?.smooth)) || (kind === 'scatter3d' && options?.cubeLine) || (['scatter', 'scatter3d'].includes(kind) && options && options.ellipseLevel !== 'none')) },
  { key: 'sizeBy', type: 'column', default: '', label: 'sizeBy', when: ({ kind }) => ['scatter', 'scatter3d', 'bubble'].includes(kind) },
  { key: 'colorBy', type: 'column', default: '', label: 'colorBy', when: ({ kind }) => ['scatter', 'bubble'].includes(kind) },
  { key: 'marginal', type: 'checkbox', default: false, label: 'marginal', when: ({ kind }, options) => kind === 'scatter' && options?.xScale === 'linear' && options?.yScale === 'linear' },
  { key: 'heatValue', type: 'internal', default: 'count', choices: ['count', 'mean'] },
  // The columns of the types that take a list of them (slots.columns, chosen in the panel).
  { key: 'columns', type: 'internal', default: [] },
  // The numbers typed for the CONSORT diagram (charts/consort.js); without a design, its example.
  { key: 'consort', type: 'internal', default: {} },
  ...CHART_KIND_FIELDS,
  // Set by the figures of a result (components/ResultFigures.vue): brackets with p-values (charts/brackets.js), and the
  // column that tells the subjects apart, whose values are joined.
  { key: 'significance', type: 'internal', default: 'none' },
  { key: 'subjectBy', type: 'internal', default: '' },
  { key: 'normalReference', type: 'checkbox', default: true, appLabel: 'normalReferenceCurve', when: ({ kind }) => kind === 'density' },
];

/** "Appearance": common to every chart type. */
export const APPEARANCE_OPTIONS = [
  { key: 'facetBy', type: 'categoryColumn', default: '', label: 'facetBy', when: fromData },
  { key: 'facetColumns', type: 'select', default: 'auto', choices: ['auto', '1', '2', '3', '4'], label: 'facetColumns', when: (context, options) => Boolean(options?.facetBy) },
  { key: 'title', type: 'text', default: '', label: 'title' },
  { key: 'xLabel', type: 'text', default: '', label: 'xLabel', when: withAxes },
  { key: 'yLabel', type: 'text', default: '', label: 'yLabel', when: withAxes },
  // The palette (charts/palettes.js) with its order (dragged in the panel) and, for "gradient", the base colour.
  { key: 'palette', type: 'palette', default: 'theme', choices: PALETTE_IDS, label: 'palette', when: fromData },
  { key: 'paletteOrder', type: 'internal', default: null },
  { key: 'gradientBase', type: 'internal', default: null },
  { key: 'colorMode', type: 'select', default: 'group', choices: ['group', 'single'], label: 'colorMode', when: ({ hasGroup }) => hasGroup },
  { key: 'legend', type: 'checkbox', default: true, label: 'legend', when: ({ hasGroup, named }) => hasGroup && !named },
  { key: 'legendPosition', type: 'select', default: 'top', choices: ['top', 'bottom', 'right'], label: 'legendPosition', when: ({ hasGroup, named }, options) => hasGroup && !named && options?.legend !== false },
  { key: 'opacity', type: 'range', default: 1, min: 0.1, max: 1, step: 0.05, label: 'opacity', when: fromData },
  { key: 'pointShape', type: 'select', default: 'circle', choices: ['circle', 'square', 'triangle', 'diamond', 'star', 'cross', 'times'], label: 'pointShape', when: ({ kind }) => WITH_SHAPES.includes(kind) },
  { key: 'shapeByGroup', type: 'checkbox', default: false, label: 'shapeByGroup', when: ({ kind, hasGroup }) => hasGroup && ['scatter', 'line', 'timeline'].includes(kind) },
  { key: 'pointSize', type: 'range', default: 3, min: 1, max: 10, step: 0.5, label: 'pointSize', when: ({ kind }) => WITH_POINTS.includes(kind) },
  { key: 'lineWidth', type: 'range', default: 1.5, min: 0.5, max: 5, step: 0.5, label: 'lineWidth', when: ({ kind }) => WITH_LINES.includes(kind) },
  { key: 'xScale', type: 'select', default: 'linear', choices: SCALES, appLabel: 'xScale', when: ({ kind, numericX }) => numericX && !FIXED_LINEAR.includes(kind) },
  { key: 'yScale', type: 'select', default: 'linear', choices: SCALES, appLabel: 'yScale', when: ({ kind, numericY }) => numericY !== false && !FIXED_LINEAR.includes(kind) },
  { key: 'xMin', type: 'number', default: null, label: 'xMin', when: ({ numericX }) => numericX },
  { key: 'xMax', type: 'number', default: null, label: 'xMax', when: ({ numericX }) => numericX },
  { key: 'yMin', type: 'number', default: null, label: 'yMin', when: ({ numericY }) => numericY !== false },
  { key: 'yMax', type: 'number', default: null, label: 'yMax', when: ({ numericY }) => numericY !== false },
  // Reference lines (annotations): one across at a y value, one up at an x value, each with an optional label.
  { key: 'refY', type: 'number', default: null, label: 'refY', placeholder: 'refNone', when: ({ numericY }) => numericY !== false },
  { key: 'refYLabel', type: 'text', default: '', label: 'refYLabel', placeholder: 'refNone', when: ({ numericY }, options) => numericY !== false && Number.isFinite(options?.refY) },
  { key: 'refX', type: 'number', default: null, label: 'refX', placeholder: 'refNone', when: ({ numericX }) => numericX },
  { key: 'refXLabel', type: 'text', default: '', label: 'refXLabel', placeholder: 'refNone', when: ({ numericX }, options) => numericX && Number.isFinite(options?.refX) },
  { key: 'grid', type: 'checkbox', default: true, label: 'grid', when: withGrid },
  { key: 'fontSize', type: 'range', default: 12, min: 9, max: 20, step: 1, label: 'fontSize' },
  // The saved and copied image (PlotChart's menu): its size (empty: as shown) and the PNG's resolution.
  { key: 'imageWidth', type: 'number', default: null, label: 'imageWidth', placeholder: 'imageAsShown' },
  { key: 'imageHeight', type: 'number', default: null, label: 'imageHeight', placeholder: 'imageAsShown' },
  { key: 'imageResolution', type: 'select', default: '2', choices: ['1', '2', '3'], label: 'imageResolution' },
];

export const CHART_OPTIONS = [...DRAWING_OPTIONS, ...APPEARANCE_OPTIONS];

/** The scale choices' labels in the app messages (the old X / Y scale selects used them). */
export const SCALE_LABELS = { linear: 'scaleLinear', log: 'scaleLog', sqrt: 'scaleSqrt', symlog: 'scaleSymlog' };

/** Every setting at its default. */
export function defaultChartOptions() {
  return Object.fromEntries(CHART_OPTIONS.map((field) => [field.key, field.default]));
}

/**
 * The looks a user likes for a chart, which say nothing about its data: an example (data/chart-examples.js) keeps them.
 * All other settings, also those that could hide the example's groups (one colour, no legend) or its data (an axis
 * range, panels), go back to their defaults.
 */
export const LOOK_OPTIONS = ['palette', 'paletteOrder', 'gradientBase', 'opacity', 'pointShape', 'pointSize', 'lineWidth', 'legendPosition', 'grid', 'fontSize', 'imageWidth', 'imageHeight', 'imageResolution'];

/** The options of an example: the defaults, the looks of `current`, then the example's settings. */
export const exampleChartOptions = (current, settings) => ({
  ...defaultChartOptions(), ...Object.fromEntries(LOOK_OPTIONS.filter((key) => current?.[key] !== undefined).map((key) => [key, current[key]])), ...settings,
});

/** The settings with the saved values that are still valid (a removed field or a choice that no longer exists is dropped). */
export function normalizeChartOptions(saved) {
  const options = defaultChartOptions();
  for (const field of CHART_OPTIONS) {
    const value = saved?.[field.key];
    if (value === undefined) continue;
    if ((field.type === 'select' || field.type === 'palette') && !field.choices.includes(value)) continue;
    if (field.type === 'level' && !(typeof value === 'string' && Number(value) > 0 && Number(value) < 1)) continue;
    if (field.key === 'columns' && !(Array.isArray(value) && value.every((id) => typeof id === 'string'))) continue;
    if (field.key === 'consort' && (typeof value !== 'object' || value === null)) continue;
    if (field.key === 'paletteOrder' && value !== null && !(Array.isArray(value) && value.every(Number.isInteger))) continue;
    if (field.key === 'gradientBase' && value !== null && !/^#[0-9a-f]{6}$/i.test(String(value))) continue;
    if (field.type === 'checkbox' && typeof value !== 'boolean') continue;
    if (['text', 'column', 'categoryColumn', 'anyColumn', 'groupLevel', 'columnLevel'].includes(field.type) && typeof value !== 'string') continue;
    if ((field.type === 'range' || field.type === 'number') && value !== null && !Number.isFinite(value)) continue;
    if (field.type === 'range' && (value < field.min || value > field.max)) continue;
    options[field.key] = value;
  }
  if (options.summaryStat === 'median' && !MEDIAN_INTERVALS.includes(options.summaryInterval)) options.summaryInterval = 'iqr';
  return options;
}

/** The fields that apply to a chart, in their sections. */
export function chartOptionSections(context, options = defaultChartOptions()) {
  const applies = (field) => field.type !== 'internal' && (!field.when || field.when(context, options));
  return [
    { id: 'drawing', fields: DRAWING_OPTIONS.filter(applies) },
    { id: 'appearance', fields: APPEARANCE_OPTIONS.filter(applies) },
  ].filter((section) => section.fields.length);
}

/** An axis domain from the "from" / "to" settings, only when both are set and in order. */
export function axisDomain(min, max) {
  return Number.isFinite(min) && Number.isFinite(max) && min < max ? [min, max] : undefined;
}
