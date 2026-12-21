// Horizontal charts (bar, box, summary): the chart is built as a vertical one and its x and y are swapped — the marks
// (barY → barX, ruleX → ruleY, …) and their channels here, the settings before and the axes after
// (charts/chart-builder.js). The settings keep the screen's meaning: "X-axis title" is the horizontal axis.

const CHANNELS = { x: 'y', y: 'x', x1: 'y1', x2: 'y2', y1: 'x1', y2: 'x2', fx: 'fy', fy: 'fx', insetLeft: 'insetTop', insetRight: 'insetBottom', insetTop: 'insetLeft', insetBottom: 'insetRight' };
const MARKS = { barY: 'barX', barX: 'barY', rectY: 'rectX', rectX: 'rectY', ruleX: 'ruleY', ruleY: 'ruleX', areaX: 'areaY', areaY: 'areaX', rect: 'rect', dot: 'dot', line: 'line', text: 'text' };

/** A mark's channels and options with x and y swapped; a text's offset above (dy < 0) becomes one to the right. */
export function swapChannels(channels = {}) {
  const swapped = {};
  for (const [key, value] of Object.entries(channels)) {
    if (key === 'dy') { swapped.dx = -value; swapped.textAnchor ??= 'start'; } else if (key === 'dx') swapped.dy = -value;
    else swapped[CHANNELS[key] ?? key] = value;
  }
  return swapped;
}

/** Plot's marks used by the charts, drawn as given or, for a horizontal chart, turned a quarter. */
export function orientedPlot(Plot, horizontal) {
  return Object.fromEntries(Object.entries(MARKS).map(([name, turned]) => [name, horizontal
    ? (data, channels) => Plot[turned](data, swapChannels(channels))
    : (data, channels) => Plot[name](data, channels)]));
}

/** The settings with their x and y swapped (titles, ranges, scales, reference lines), for building a horizontal chart. */
export function swapAxisSettings(options) {
  const swapped = { ...options };
  for (const [a, b] of [['xLabel', 'yLabel'], ['xMin', 'yMin'], ['xMax', 'yMax'], ['xScale', 'yScale']]) [swapped[a], swapped[b]] = [options[a], options[b]].reverse();
  return swapped;
}

/** Plot's options with the x and y axes (and fx / fy) swapped. */
export function swapAxes(spec) {
  const { x, y, fx, fy, ...rest } = spec;
  return { ...rest, ...(y ? { x: y } : {}), ...(x ? { y: x } : {}), ...(fx ? { fy: fx } : {}), ...(fy ? { fx: fy } : {}) };
}
