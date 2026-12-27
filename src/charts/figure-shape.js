// The shape of the figures of a result (components/FigureArea.vue): a ratio that stays when a figure is resized, and the
// width it starts with. A figure with a line per row (a forest plot) has the height of its rows instead.

/** ratio: width to height (null: the height is given by the rows); width: in px, before the user changes it. */
export const FIGURE_SHAPES = {
  square: { ratio: 1, width: 420 },
  standard: { ratio: 4 / 3, width: 560 },
  wide: { ratio: 2, width: 680 },
  rows: { ratio: null, width: 640 },
  panel: { ratio: 4 / 3, width: 340 }, // one of a group, or a small one beside the main figure
};
export const MIN_FIGURE_WIDTH = 280;
/** Between the figures of a group. */
export const FIGURE_GAP = 16;

const SQUARE_KINDS = ['qq', 'roc', 'contour'];
const ROW_KINDS = ['estimates', 'balance', 'dumbbell'];

/** The shape of a figure drawn as a chart type (charts/types/). */
export function shapeOfKind(kind, { horizontal = false } = {}) {
  if (SQUARE_KINDS.includes(kind)) return FIGURE_SHAPES.square;
  return ROW_KINDS.includes(kind) || horizontal ? FIGURE_SHAPES.rows : FIGURE_SHAPES.standard;
}

/** The width drawn: the one chosen or the shape's, within the room there is; the narrowest only where it fits. */
export function figureWidth(chosen, shape, available) {
  const wanted = Number.isFinite(chosen) ? chosen : shape.width;
  return Math.round(Math.min(available, Math.max(MIN_FIGURE_WIDTH, wanted)));
}

/** `rowsHeight`: the height of a figure without a ratio; `extra`: room below or above that does not grow (numbers at risk), also by the width (a legend in rows). */
export const figureHeight = (width, shape, { rowsHeight = 340, extra = 0 } = {}) => (shape.ratio ? Math.round(width / shape.ratio) + (typeof extra === 'function' ? extra(width) : extra) : rowsHeight);

/** How many of `count` figures of a width stand side by side. */
export const figuresPerRow = (width, available, count) => Math.max(1, Math.min(count, Math.floor((available + FIGURE_GAP) / (width + FIGURE_GAP))));
