// Standardized differences of covariates before and after weighting or matching (love plot), from a result.
export async function data() { throw new Error('The balance comes from a result.'); }

/** layers: { groups, names: covariates in order, rows: [{ x, name, group }] } */
export function draw({ Plot, layers, r, colourField, ink, o }) {
  const longest = Math.max(0, ...layers.names.map((name) => [...String(name)].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  return {
    marks: [
      Plot.ruleX([-0.1, 0.1], { stroke: 'currentColor', strokeDasharray: '4,4', strokeOpacity: 0.6 }),
      Plot.ruleX([0], { stroke: 'currentColor', strokeOpacity: 0.7 }),
      // Before: open circles; after: filled squares.
      ...layers.groups.map((group, k) => Plot.dot(layers.rows.filter((d) => d.group === group), { x: 'x', y: 'name', stroke: colourField ? 'group' : ink, fill: k === 0 ? 'none' : colourField ? 'group' : ink, symbol: k === 0 ? 'circle' : 'square', strokeWidth: 2, r: r + 2, tip: true })),
    ],
    xAxis: { nice: true },
    yAxis: { type: 'point', domain: layers.names, label: null, nice: false, padding: 0.6 },
    extra: { marginLeft: Math.round(Math.min(280, 28 + longest * o.fontSize)), color: { domain: layers.groups, label: ' ' } },
  };
}

export function table({ layers, xLabel }) {
  return { columns: [{ key: 'name', label: '' }, { key: 'group', label: '' }, { key: 'x', label: xLabel }], rows: layers.rows };
}
