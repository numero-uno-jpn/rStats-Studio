// The settings of a result's figures (components/FigureArea.vue): which of the chart tool's settings they have, and how a
// figure with a drawing of its own takes them. What changes the numbers of the tables (the level of an interval, how it is
// calculated, a statistic) is chosen in the analysis, so that a figure never differs from them; what is only seen in the
// figure (whether it shows the interval, the SD instead of it, the whiskers, the bins) is chosen here.
import { paletteColors } from './palettes.js';
import { APPEARANCE_OPTIONS, DRAWING_OPTIONS, axisDomain, defaultChartOptions } from './chart-options.js';

const LOOKS = ['title', 'xLabel', 'yLabel', 'palette', 'paletteOrder', 'gradientBase', 'legend', 'legendPosition', 'opacity', 'pointShape', 'shapeByGroup', 'pointSize', 'lineWidth', 'xMin', 'xMax', 'yMin', 'yMax', 'refY', 'refYLabel', 'refX', 'refXLabel', 'grid', 'fontSize'];
export const DRAWINGS = ['orientation', 'summaryElement', 'summaryInterval', 'showInterval', 'summaryPoints', 'dodge', 'barLabels', 'breaks', 'binCount', 'binWidth', 'binStart', 'normalCurve', 'densityCurve', 'boxPoints', 'pointLayout', 'jitterWidth', 'boxMean', 'whisker', 'notch', 'violin', 'band', 'predictionBand', 'marginal'];
/** The levels: only for a figure whose analysis has no level of its own to give (its options do not name it). */
export const LEVELS = ['ciLevel', 'bandLevel'];
/** Those of a group of figures with drawings of their own (their names and ranges differ), and of a single one. */
export const GROUP_LOOK = ['palette', 'paletteOrder', 'gradientBase', 'pointSize', 'lineWidth', 'grid', 'fontSize'];
export const SINGLE_LOOK = ['title', 'xLabel', 'yLabel', 'xMin', 'xMax', 'yMin', 'yMax', ...GROUP_LOOK];
// Settings that do nothing for some figures (`without` of ResultFigure.vue): those drawn in the colour of the text, and
// the range or everything of an axis with names or without numbers.
export const COLOURS = ['palette', 'paletteOrder', 'gradientBase'];
export const X_RANGE = ['xMin', 'xMax'];
export const Y_RANGE = ['yMin', 'yMax'];
export const Y_AXIS = ['yLabel', ...Y_RANGE];
export const X_AXIS = ['xLabel', ...X_RANGE];
/** The settings a figure drawn as a chart type can have. */
export const FIGURE_OPTION_KEYS = [...DRAWINGS, ...LOOKS];
export const figureOptionKeys = ({ options } = {}) => [...FIGURE_OPTION_KEYS, ...LEVELS.filter((key) => options?.[key] === undefined)];

/** What figures start with: the chart tool's settings, without its grid. */
export const figureDefaults = (own = {}) => ({ ...defaultChartOptions(), grid: false, ...own });

const chosen = (fields, keys, context, options) => fields.filter((field) => keys.includes(field.key) && field.type !== 'internal' && (!field.when || field.when(context, options)));

/**
 * The sections for ChartOptionsPanel; `drawn`: from rows by the chart type, so that how it is drawn can change too; `keys`: the
 * settings of the figure (figureOptionKeys).
 */
export const figureSections = ({ drawn, keys = FIGURE_OPTION_KEYS }) => (context, options) => [
  { id: 'drawing', fields: chosen(DRAWING_OPTIONS, drawn ? keys.filter((key) => key !== 'showInterval') : ['showInterval'], context, options) },
  { id: 'appearance', fields: chosen(APPEARANCE_OPTIONS, LOOKS, context, options) },
].filter(({ fields }) => fields.length);

/** The sections for a figure with a drawing of its own: its fields, and those of `keys` that every figure has. */
export const ownSections = (fields, keys) => (context, options) => [
  { id: 'drawing', fields: fields.filter((field) => !field.when || field.when(context, options)) },
  { id: 'appearance', fields: APPEARANCE_OPTIONS.filter(({ key, type }) => keys.includes(key) && type !== 'internal') },
].filter((section) => section.fields.length);

/** The theme's colours with those of the palette chosen; a gradient is spread over the series, so that few still differ. */
export function lookColors(colors, look) {
  if (!look || (look.palette === 'theme' && !look.paletteOrder)) return colors;
  const all = paletteColors(look.palette, { series: colors.series, base: look.gradientBase || colors.categorical, background: colors.background, order: look.paletteOrder });
  const count = look.series ?? 4;
  const series = look.palette === 'gradient' && count > 1 && count < all.length
    ? Array.from({ length: count }, (_, index) => all[Math.round((index * (all.length - 1)) / (count - 1))])
    : all;
  return { ...colors, series, categorical: series[0] ?? colors.categorical };
}

/** The size of the text in px, and how much larger it is than the figures' own (12 px). */
export const textSize = (context) => context?.look?.fontSize ?? 12;
export const textScale = (context) => textSize(context) / 12;

// The marks the width of the lines is for; lines of different widths keep their proportions, as do the points.
const LINES = ['line', 'link', 'rule', 'arrow', 'linear-regression', 'contour'];
const DEFAULTS = defaultChartOptions();
function resize(marks, look) {
  const points = look.pointSize / DEFAULTS.pointSize;
  const lines = look.lineWidth / DEFAULTS.lineWidth;
  for (const mark of marks) {
    if (points !== 1 && mark.ariaLabel === 'dot' && Number.isFinite(mark.r)) mark.r *= points;
    // A dashed rule is a line to compare with, not data.
    if (lines !== 1 && LINES.includes(mark.ariaLabel) && !(mark.ariaLabel === 'rule' && mark.strokeDasharray)) mark.strokeWidth = (Number(mark.strokeWidth) || 1) * lines;
  }
}

// Marks that stand beside the frame or explain the figure are not cut at it.
function cutAtFrame({ ariaLabel = '', channels, clip }) {
  if (clip || /axis|tip|frame/.test(ariaLabel ?? '')) return false;
  return ariaLabel !== 'text' || Boolean(channels?.x && channels?.y);
}

/** A figure's options for Plot with its settings: names, ranges, grid and size of the text. */
export function withLook(options, look) {
  if (!look) return options;
  const x = axisDomain(look.xMin, look.xMax);
  const y = axisDomain(look.yMin, look.yMax);
  const axis = (scale, label, domain) => ({ ...scale, ...(label ? { label } : {}), ...(domain ? { domain, nice: false } : {}) });
  const marks = (options.marks ?? []).flat(Infinity).filter((mark) => mark && typeof mark === 'object');
  resize(marks, look);
  if (x || y) for (const mark of marks) if (cutAtFrame(mark)) mark.clip = 'frame';
  return {
    ...options,
    ...(look.title ? { title: look.title } : {}),
    ...(look.fontSize ? { style: { ...options.style, fontSize: `${look.fontSize}px` } } : {}),
    ...(look.grid ? { showGrid: true } : {}),
    x: axis(options.x, look.xLabel, x),
    y: axis(options.y, look.yLabel, y),
  };
}
