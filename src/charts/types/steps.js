// Survival curves of groups from a result, as steps. Not a type of the chart builder: the data are given by the figures of
// the analyses (rStats.js survPlotData).
export async function data() { throw new Error('The curves come from a result.'); }

/** layers: { steps: [{ group, x, y, ymin, ymax }], censor: [{ group, x, y, n }], groups, band } */
export function draw({ Plot, layers, strokeWidth, ink, colourField }) {
  const { steps, censor, groups, band } = layers;
  const colour = colourField ?? ink;
  const bounded = band ? steps.filter(({ ymin, ymax }) => Number.isFinite(ymin) && Number.isFinite(ymax)) : [];
  return {
    marks: [
      ...(bounded.length ? [Plot.areaY(bounded, { x: 'x', y1: 'ymin', y2: 'ymax', z: 'group', fill: colour, fillOpacity: 0.14, curve: 'step-after' })] : []),
      Plot.line(steps, { x: 'x', y: 'y', z: 'group', stroke: colour, strokeWidth, curve: 'step-after', tip: true }),
      Plot.dot(censor, { x: 'x', y: 'y', stroke: colour, symbol: 'plus', r: 4, strokeWidth: 1.5 }),
    ],
    yAxis: { domain: [0, 1], nice: false, tickFormat: (value) => `${Math.round(value * 100)}%` },
    extra: { color: { domain: groups } },
  };
}

export function table({ layers, xLabel, yLabel }, groupLabel) {
  return { columns: [{ key: 'group', label: groupLabel }, { key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.steps };
}
