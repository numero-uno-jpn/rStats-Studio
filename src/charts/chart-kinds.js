// The chart types beyond the basic ones: the columns each takes (`slots`) and its own settings (`fields`, in the form of
// charts/chart-options.js). Data only: how they are computed and drawn is in charts/types/<kind>.js, their words in
// i18n/chart-kinds.js.
//
// slots: { x, y, group }, each { label (a key of chartOptionMessages), kind: 'numeric' | 'category' | 'any', optional,
// hint (the names such columns usually have, charts/chart-columns.js) }.
// tall: the chart grows with its lines (payload.height). colours: what is coloured is not (only) the group column.

const only = (kind) => (context) => context.kind === kind;
const field = (kind, key, type, more) => {
  const { when, ...rest } = more;
  return { key, type, label: key, ...rest, when: (context, options) => only(kind)(context) && (!when || when(context, options)) };
};

/** Which axes are numeric (the others hold names): the settings of an axis show only for a numeric one. */
export const CHART_KIND_AXES = {
  ridgeline: { x: true, y: false }, dumbbell: { x: true, y: false }, pyramid: { x: true, y: false }, pareto: { x: false, y: true }, waterfall: { x: false, y: true },
};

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
    tall: true, colours: true,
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
};

/** The settings of these types; one that several types share is one field that applies to each. */
export const CHART_KIND_FIELDS = Object.values(Object.values(CHART_KINDS).flatMap(({ fields }) => fields).reduce((found, item) => {
  const earlier = found[item.key];
  found[item.key] = earlier ? { ...earlier, when: (...args) => earlier.when(...args) || item.when(...args) } : item;
  return found;
}, {}));
