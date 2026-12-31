// The chart types beyond the basic ones: the columns each takes (`slots`) and its own settings (`fields`, in the form of
// charts/chart-options.js). Data only: how they are computed and drawn is in charts/types/<kind>.js, their words in
// i18n/chart-kinds.js.
//
// slots: { x, y, group }, each { label (a key of chartOptionMessages), kind: 'numeric' | 'category' | 'any' | 'time' (dates or times), optional,
// hint (the names such columns usually have, charts/chart-columns.js) }.
// slots.columns: several columns in an order, { label, kind, min, max, start (how many are chosen at first), order (a key of
// i18n/column-picker.js), two (prefer those with two values) }.
// turns: a cube that can be dragged around (charts/projection-3d.js).
// manual: drawn from typed numbers (charts/consort.js), not from the data.
// colours: what is coloured is not (only) the group column. plain: no axes. named: the names are on the shapes, no legend.

import { DATE_FORMATS } from '../services/transforms/dates.js';

const only = (kind) => (context) => context.kind === kind;
const field = (kind, key, type, more) => {
  const { when, ...rest } = more;
  return { key, type, label: key, ...rest, when: (context, options) => only(kind)(context) && (!when || when(context, options)) };
};

const NONE = { x: false, y: false };

/** Which axes are numeric (the others hold names): the settings of an axis show only for a numeric one. */
export const CHART_KIND_AXES = {
  ridgeline: { x: true, y: false }, dumbbell: { x: true, y: false }, pyramid: { x: true, y: false }, pareto: { x: false, y: true }, waterfall: { x: false, y: true },
  pie: NONE, treemap: NONE, funnel: NONE, mosaic: NONE, heatmap: NONE, sankey: NONE, alluvial: NONE, chord: NONE, venn: NONE, consort: NONE, scatter3d: NONE, histogram3d: NONE, bubble: { x: true, y: true }, datecount: { x: false, y: true },
  contour: { x: true, y: true }, parallel: { x: false, y: true }, swimmer: { x: true, y: false }, timeline: { x: false, y: true }, balance: { x: true, y: false },
};

// The view of a cube: also set by dragging the chart (PlotChart "turnable"). view: changes the drawing, not the data.
const viewFields = (kind) => [
  { ...field(kind, 'viewTurn', 'range', { default: 30, min: 0, max: 359, step: 1 }), view: true },
  { ...field(kind, 'viewTilt', 'range', { default: 20, min: 0, max: 90, step: 1 }), view: true },
];

const flowFields = (kind) => [
  field(kind, 'flowValues', 'checkbox', { default: true }),
  field(kind, 'flowThickness', 'range', { default: 14, min: 4, max: 40, step: 1 }),
  field(kind, 'flowGap', 'range', { default: 12, min: 0, max: 40, step: 1 }),
];

/** The share of the points a region holds (charts/spread.js). */
const ELLIPSE_LEVELS = ['none', '0.5', '0.8', '0.9', '0.95', '0.99', 'own'];
const ownEllipse = (kind) => field(kind, 'ellipseOwnLevel', 'level', { default: '0.95', when: (_, options) => options?.ellipseLevel === 'own' });

/** More settings of the types that have no entry below (their others are in charts/chart-options.js). */
const BASIC_KIND_FIELDS = [
  field('bar', 'barLabelPlace', 'select', { default: 'above', choices: ['above', 'middle'], when: ({ hasGroup }, options) => options?.barLabels && (!hasGroup || options.barArrangement === 'dodge') }),
  field('bar', 'barOutline', 'range', { default: 0, min: 0, max: 3, step: 0.5 }),
  field('histogram', 'histogramLabels', 'checkbox', { default: false, when: ({ hasGroup }) => !hasGroup }),
  field('scatter', 'ellipseLevel', 'select', { default: 'none', choices: ELLIPSE_LEVELS }), ownEllipse('scatter'),
  field('line', 'lineRepeat', 'select', { default: 'none', choices: ['none', 'mean', 'median', 'sum'] }),
  field('line', 'linePoints', 'checkbox', { default: true }),
  field('line', 'lineReverse', 'checkbox', { default: false }),
  // Its own key: "labelBy" is filled in by the types that always write the names.
  field('scatter', 'pointNames', 'anyColumn', { default: '' }),
];

export const CHART_KINDS = {
  ridgeline: {
    slots: { x: { label: 'slot.value', kind: 'numeric' }, group: { label: 'slot.group', kind: 'category' } },
    fields: [
      field('ridgeline', 'ridgeOverlap', 'range', { default: 0.5, min: 0, max: 0.95, step: 0.05 }),
      field('ridgeline', 'ridgeFill', 'select', { default: 'line', choices: ['line', 'background', 'none'] }),
      field('ridgeline', 'ridgeSort', 'select', { default: 'level', choices: ['level', 'mean', 'median'] }),
      field('ridgeline', 'ridgeReverse', 'checkbox', { default: false }),
      field('ridgeline', 'bandwidth', 'range', { default: 1, min: 0.2, max: 2, step: 0.1 }),
    ],
  },
  dumbbell: {
    slots: { x: { label: 'slot.before', kind: 'numeric', hint: 'before' }, y: { label: 'slot.after', kind: 'numeric', hint: 'after' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    colours: true,
    fields: [
      field('dumbbell', 'labelBy', 'anyColumn', { default: '' }),
      field('dumbbell', 'dumbbellSort', 'select', { default: 'largest', choices: ['largest', 'smallest', 'before', 'after', 'label', 'none'] }),
      field('dumbbell', 'dumbbellColour', 'select', { default: 'direction', choices: ['direction', 'group'], when: ({ hasGroup, groupChosen }) => hasGroup && groupChosen }),
      field('dumbbell', 'dumbbellValues', 'checkbox', { default: false }),
      field('dumbbell', 'dumbbellDifference', 'checkbox', { default: false }),
    ],
  },
  pyramid: {
    slots: { x: { label: 'slot.age', kind: 'numeric', hint: 'age' }, group: { label: 'slot.sex', kind: 'category', hint: 'sex' }, y: { label: 'slot.countOptional', kind: 'numeric', optional: true } },
    fields: [
      field('pyramid', 'pyramidLeft', 'groupLevel', { default: '' }),
      field('pyramid', 'pyramidRight', 'groupLevel', { default: '' }),
      field('pyramid', 'pyramidWidth', 'number', { default: null }),
      field('pyramid', 'pyramidFrom', 'number', { default: null }),
      field('pyramid', 'pyramidTo', 'number', { default: null }),
      field('pyramid', 'pyramidUnit', 'select', { default: 'percent', choices: ['percent', 'count'] }),
      field('pyramid', 'pyramidOrder', 'select', { default: 'oldTop', choices: ['oldTop', 'youngTop'] }),
    ],
  },
  pareto: {
    slots: { x: { label: 'slot.category', kind: 'any' }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true } },
    fields: [
      field('pareto', 'paretoUnit', 'select', { default: 'count', choices: ['count', 'percent'] }),
      field('pareto', 'paretoStart', 'select', { default: 'center', choices: ['center', 'right'] }),
      field('pareto', 'paretoCutoff', 'number', { default: 80, placeholder: 'refNone' }),
    ],
  },
  waterfall: {
    slots: { x: { label: 'slot.beforeOrChange', kind: 'numeric', hint: 'before' }, y: { label: 'slot.afterOptional', kind: 'numeric', optional: true, hint: 'after' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    colours: true,
    fields: [
      field('waterfall', 'waterfallMeasure', 'select', { default: 'ratio', choices: ['ratio', 'value'], when: ({ yChosen }) => yChosen }),
      field('waterfall', 'waterfallUpper', 'number', { default: 0.2, placeholder: 'refNone' }),
      field('waterfall', 'waterfallLower', 'number', { default: -0.3, placeholder: 'refNone' }),
      field('waterfall', 'waterfallComplete', 'number', { default: -0.99, placeholder: 'refNone' }),
      field('waterfall', 'waterfallBoundary', 'select', { default: 'below', choices: ['below', 'above'] }),
      field('waterfall', 'waterfallLines', 'checkbox', { default: true }),
      field('waterfall', 'waterfallNames', 'select', { default: 'none', choices: ['none', 'axis', 'value'] }),
      field('waterfall', 'labelBy', 'anyColumn', { default: '', when: (_, options) => options?.waterfallNames === 'axis' }),
      field('waterfall', 'waterfallAscending', 'checkbox', { default: false }),
    ],
  },
  pie: {
    slots: { x: { label: 'slot.category', kind: 'any' }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true } },
    colours: true, plain: true,
    fields: [
      field('pie', 'pieHole', 'range', { default: 0, min: 0, max: 0.8, step: 0.05 }),
      field('pie', 'pieSort', 'select', { default: 'value', choices: ['value', 'level'] }),
      field('pie', 'pieMost', 'range', { default: 6, min: 2, max: 12, step: 1 }),
      field('pie', 'pieNames', 'checkbox', { default: true }),
      field('pie', 'pieValues', 'select', { default: 'percent', choices: ['percent', 'value', 'both', 'none'] }),
      field('pie', 'pieDirection', 'select', { default: 'right', choices: ['right', 'left'] }),
    ],
  },
  treemap: {
    slots: { columns: { label: 'slot.nested', kind: 'category', min: 1, max: 4, start: 2, order: 'outerToInner' }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true } },
    colours: true, plain: true, named: true,
    fields: [field('treemap', 'treemapValues', 'checkbox', { default: true })],
  },
  funnel: {
    slots: { x: { label: 'slot.stage', kind: 'any' }, y: { label: 'slot.peopleOptional', kind: 'numeric', optional: true, hint: 'amount' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    plain: true,
    fields: [
      field('funnel', 'funnelShape', 'select', { default: 'bars', choices: ['bars', 'area'] }),
      field('funnel', 'funnelConnector', 'checkbox', { default: true, when: (_, options) => options?.funnelShape !== 'area' }),
      field('funnel', 'funnelOrder', 'select', { default: 'value', choices: ['value', 'level'] }),
      field('funnel', 'funnelText', 'select', { default: 'both', choices: ['both', 'value', 'first', 'previous', 'none'] }),
    ],
  },
  mosaic: {
    slots: { x: { label: 'slot.category', kind: 'category' }, group: { label: 'slot.divided', kind: 'category' } },
    plain: true, fields: [],
  },
  heatmap: {
    slots: { x: { label: 'slot.across', kind: 'category' }, group: { label: 'slot.down', kind: 'category' }, y: { label: 'slot.cellOptional', kind: 'numeric', optional: true } },
    fields: [
      field('heatmap', 'heatStat', 'select', { default: 'mean', choices: ['mean', 'median', 'sum'], when: ({ yChosen }) => yChosen }),
      field('heatmap', 'heatSort', 'select', { default: 'none', choices: ['none', 'descending', 'ascending'] }),
      field('heatmap', 'heatText', 'checkbox', { default: true }),
    ],
  },
  contour: {
    slots: { x: { label: 'slot.horizontal', kind: 'numeric' }, y: { label: 'slot.vertical', kind: 'numeric' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    fields: [
      field('contour', 'contourFill', 'checkbox', { default: true }),
      field('contour', 'contourLines', 'checkbox', { default: true }),
      field('contour', 'contourPoints', 'checkbox', { default: true }),
      field('contour', 'contourCount', 'range', { default: 10, min: 3, max: 30, step: 1 }),
      field('contour', 'contourSmooth', 'range', { default: 20, min: 5, max: 60, step: 5 }),
    ],
  },
  parallel: {
    slots: { columns: { label: 'slot.axes', kind: 'numeric', min: 2, max: 12, start: 4, order: 'leftToRight' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    fields: [field('parallel', 'parallelRange', 'select', { default: 'each', choices: ['each', 'total'] })],
  },
  sankey: {
    slots: { x: { label: 'slot.from', kind: 'any', hint: 'from' }, group: { label: 'slot.to', kind: 'any', hint: 'to' }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true, hint: 'amount' } },
    colours: true, plain: true, named: true,
    fields: flowFields('sankey'),
  },
  alluvial: {
    slots: { columns: { label: 'slot.steps', kind: 'category', min: 2, max: 6, start: 3, order: 'leftToRight' }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true } },
    colours: true, plain: true, named: true,
    fields: flowFields('alluvial'),
  },
  chord: {
    slots: { x: { label: 'slot.from', kind: 'any', hint: 'from' }, group: { label: 'slot.to', kind: 'any', hint: 'to' }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true, hint: 'amount' } },
    colours: true, plain: true, named: true,
    fields: [
      field('chord', 'chordArrow', 'checkbox', { default: true }),
      field('chord', 'chordRotate', 'range', { default: 0, min: 0, max: 350, step: 10 }),
    ],
  },
  venn: {
    slots: { columns: { label: 'slot.sets', kind: 'category', min: 2, max: 3, start: 3, two: true, order: 'sets' } },
    colours: true, plain: true, named: true,
    fields: [
      ...[0, 1, 2].map((column) => ({ ...field('venn', `vennValue${column + 1}`, 'columnLevel', { default: '', when: ({ columnLevels }) => Boolean(columnLevels?.[column]) }), label: 'vennValue', column })),
      field('venn', 'vennPercent', 'checkbox', { default: false }),
      field('venn', 'vennProportional', 'checkbox', { default: false }),
      field('venn', 'vennFill', 'checkbox', { default: true }),
      field('venn', 'vennSize', 'range', { default: 1, min: 0.5, max: 1, step: 0.05 }),
    ],
  },
  bubble: {
    slots: { x: { label: 'slot.horizontal', kind: 'numeric' }, y: { label: 'slot.vertical', kind: 'numeric' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    fields: [
      field('bubble', 'bubbleMax', 'range', { default: 36, min: 10, max: 90, step: 2 }),
      field('bubble', 'bubbleOutline', 'checkbox', { default: false }),
      field('bubble', 'pointNames', 'anyColumn', { default: '' }),
    ],
  },
  datecount: {
    slots: { x: { label: 'slot.time', kind: 'time' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true }, y: { label: 'slot.amountOptional', kind: 'numeric', optional: true, hint: 'amount' } },
    fields: [
      field('datecount', 'timeFormat', 'select', { default: 'auto', choices: DATE_FORMATS }),
      field('datecount', 'dateUnit', 'select', { default: 'auto', choices: ['auto', 'day', 'week', 'month', 'quarter', 'year'] }),
    ],
  },
  timeline: {
    slots: { x: { label: 'slot.time', kind: 'time' }, columns: { label: 'slot.series', kind: 'numeric', min: 1, max: 8, start: 1, order: '' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    colours: true,
    fields: [
      field('timeline', 'timeFormat', 'select', { default: 'auto', choices: DATE_FORMATS }),
      field('timeline', 'timeRepeat', 'select', { default: 'mean', choices: ['mean', 'median', 'sum'] }),
      field('timeline', 'timeGaps', 'checkbox', { default: true }),
      field('timeline', 'timePoints', 'select', { default: 'auto', choices: ['auto', 'show', 'hide'] }),
      field('timeline', 'timeTrend', 'select', { default: 'none', choices: ['none', 'linear', 'quadratic', 'smooth', 'moving'] }),
      field('timeline', 'timeSmooth', 'range', { default: 0.5, min: 0.1, max: 1, step: 0.05, when: (_, options) => options?.timeTrend === 'smooth' }),
      field('timeline', 'timeWindow', 'range', { default: 7, min: 2, max: 30, step: 1, when: (_, options) => options?.timeTrend === 'moving' }),
      field('timeline', 'timeTrendLog', 'checkbox', { default: false, when: (_, options) => ['linear', 'quadratic', 'smooth'].includes(options?.timeTrend) }),
    ],
  },
  scatter3d: {
    slots: { columns: { label: 'slot.cube', kind: 'numeric', min: 3, max: 3, start: 3, order: 'cube' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true } },
    plain: true, turns: true,
    fields: [field('scatter3d', 'cubeLine', 'checkbox', { default: false }), field('scatter3d', 'ellipseLevel', 'select', { default: 'none', choices: ELLIPSE_LEVELS }), ownEllipse('scatter3d'), ...viewFields('scatter3d'), { ...field('scatter3d', 'viewDrop', 'checkbox', { default: false }), view: true }],
  },
  histogram3d: {
    slots: { x: { label: 'slot.value', kind: 'numeric' }, group: { label: 'slot.group', kind: 'category' } },
    plain: true, turns: true,
    fields: [
      ...viewFields('histogram3d'),
      field('histogram3d', 'depthUnit', 'select', { default: 'count', choices: ['count', 'percent'] }),
      { ...field('histogram3d', 'depthThickness', 'range', { default: 0.7, min: 0.1, max: 1, step: 0.05 }), view: true },
    ],
  },
  consort: {
    slots: {}, plain: true, manual: true,
    fields: [field('consort', 'consortReasons', 'checkbox', { default: true }), field('consort', 'consortStages', 'checkbox', { default: true })],
  },
  balance: {
    slots: { group: { label: 'slot.treatment', kind: 'category', hint: 'treatment', two: true }, columns: { label: 'slot.covariates', kind: 'any', min: 1, max: 20, start: 5, order: '' } },
    colours: true,
    fields: [
      field('balance', 'balanceTreated', 'groupLevel', { default: '' }),
      field('balance', 'balanceEstimand', 'select', { default: 'ATT', choices: ['ATT', 'ATC', 'ATE'] }),
      field('balance', 'balanceMatches', 'range', { default: 1, min: 1, max: 5, step: 1 }),
      field('balance', 'balanceCaliper', 'number', { default: 0.2, min: 0, max: 5, step: 0.05, placeholder: 'refNone' }),
    ],
  },
  swimmer: {
    slots: { x: { label: 'slot.duration', kind: 'numeric', hint: 'duration' }, group: { label: 'slot.groupOptional', kind: 'category', optional: true }, columns: { label: 'slot.events', kind: 'numeric', min: 0, max: 6, start: 0, order: '' } },
    fields: [
      field('swimmer', 'labelBy', 'anyColumn', { default: '' }),
      field('swimmer', 'swimmerSort', 'select', { default: 'total', choices: ['total', 'group', 'none'] }),
      field('swimmer', 'swimmerWidth', 'range', { default: 0.7, min: 0.2, max: 1, step: 0.05 }),
    ],
  },
};

/** The settings of these types; one that several types share is one field that applies to each. */
export const CHART_KIND_FIELDS = Object.values([...BASIC_KIND_FIELDS, ...Object.values(CHART_KINDS).flatMap(({ fields }) => fields)].reduce((found, item) => {
  const earlier = found[item.key];
  found[item.key] = earlier ? { ...earlier, when: (...args) => earlier.when(...args) || item.when(...args) } : item;
  return found;
}, {}));
