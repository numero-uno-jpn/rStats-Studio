// Where the points of two columns crowd: contours of Plot's density mark. They are a drawing aid (smoothed in pixels), so
// no density values are given as results.
import { present } from '../chart-names.js';
import { groupLevels, shaped } from '../chart-values.js';

export async function data({ data, xVariable, yVariable, groupVariable, t }) {
  if (!xVariable || !yVariable) throw new Error(t('chartNeedsX'));
  const [x, y, by] = [xVariable.name, yVariable.name, groupVariable?.name];
  const valid = data.filter((row) => [x, y].every((name) => present(row[name]) && Number.isFinite(Number(row[name]))) && (!by || present(row[by])))
    .map((row) => ({ __rowId: row.__rowId, x: Number(row[x]), y: Number(row[y]), ...(by ? { group: String(row[by]) } : {}) }));
  if (valid.length < 3) throw new Error(t('chartNeedsTwoObservations'));
  return {
    layers: { valid, groups: by ? groupLevels(groupVariable, data.filter((row) => present(row[by]))) : null }, groupField: by, needsNumericX: true,
    xScaleValues: valid.map((d) => d.x), yScaleValues: valid.map((d) => d.y), xLabel: xVariable.label || x, yLabel: yVariable.label || y,
  };
}

export function draw({ Plot, layers, o, r, strokeWidth, opacity, ink, colourField, groupField }) {
  const colour = (channel) => ({ [channel]: colourField ? 'group' : ink });
  const base = { x: 'x', y: 'y', bandwidth: o.contourSmooth, thresholds: o.contourCount, clip: true, ...(groupField ? { z: 'group' } : {}) };
  return {
    marks: [
      // One light layer over another: darker where the points crowd.
      ...(o.contourFill ? [Plot.density(layers.valid, { ...base, ...colour('fill'), fillOpacity: (opacity * 1.4) / o.contourCount })] : []),
      ...(o.contourPoints ? [Plot.dot(layers.valid, shaped({ x: 'x', y: 'y', r, ...colour('fill'), fillOpacity: 0.5 * opacity, tip: true }, o.pointShape))] : []),
      ...(o.contourLines ? [Plot.density(layers.valid, { ...base, ...colour('stroke'), strokeWidth: Math.max(0.5, strokeWidth - 0.5), strokeOpacity: 0.8 * opacity })] : []),
    ],
    extra: colourField ? { color: { domain: layers.groups, legend: o.legend } } : {},
  };
}

export function table({ layers, xLabel, yLabel, groupField }, groupLabel) {
  return { columns: [...(groupField ? [{ key: 'group', label: groupLabel }] : []), { key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.valid };
}
