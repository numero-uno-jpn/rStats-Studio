// The look of a figure for an article, for every figure of a result (components/PlotChart.vue, docs/FIGURE_QUALITY.ja.md):
// a line for each axis, no grid (unless asked for: `showGrid`), and the names of the axes at their middle without arrows. What is drawn stays the same.

// A label at the end of the axis needs no room beside the numbers; one beside them does.
const LABEL_ROOM = 14;

/** Plot's options → the same chart in the look of an article. */
export function paperStyle(Plot, options) {
  const { marks = [], showGrid = false, ...rest } = options;
  // Larger text needs more room at the axes.
  const larger = Math.max(1, (parseFloat(rest.style?.fontSize) || 12) / 12);
  if (rest.marginBottom >= 40 && rest.marginBottom <= 70) rest.marginBottom = Math.round(rest.marginBottom * larger);
  // A chart without axes (a pie, a network, a tree) has no lines either.
  const drawn = (scale) => rest.axis !== null && scale?.axis !== null;
  const named = (scale) => ({ labelAnchor: 'center', labelArrow: 'none', ...scale, grid: showGrid });
  const hasY = drawn(rest.y), hasX = drawn(rest.x);
  const beside = hasY && rest.y?.label && rest.y.labelAnchor === undefined;
  // Without a name beside the axis, a chart makes the room for its names itself.
  if (beside && Number.isFinite(rest.marginLeft)) rest.marginLeft = Math.round(rest.marginLeft * larger);
  return {
    ...rest,
    grid: false,
    ...(beside && Number.isFinite(rest.marginLeft) ? { marginLeft: rest.marginLeft + LABEL_ROOM } : {}),
    // So does the name of the x axis, for letters that reach below the line; a chart with more below its axis places it itself.
    x: { ...(hasX && rest.marginBottom >= 40 && rest.marginBottom <= 70 * larger ? { labelOffset: rest.marginBottom - 7 } : {}), ...named(rest.x) },
    // The name of the y axis keeps a little space from the edge of the image.
    y: { ...(beside && Number.isFinite(rest.marginLeft) ? { labelOffset: rest.marginLeft + LABEL_ROOM - 7 } : {}), ...named(rest.y) },
    marks: [
      ...marks,
      ...(hasY && !rest.y?.insetBottom ? [Plot.frame({ anchor: 'left', facetAnchor: 'left', stroke: 'currentColor' })] : []),
      ...(hasX && !rest.y?.insetBottom ? [Plot.frame({ anchor: 'bottom', stroke: 'currentColor' })] : []),
    ],
  };
}
