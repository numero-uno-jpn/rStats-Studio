// Line chart of two numeric columns, also by group.
import { loadRStats } from '../../services/rstats.js';
import { rawGroups, shaped } from '../chart-values.js';

export async function data({ data, xVariable, yVariable, groupVariable, options, t }) {
  let layers;
  let needsNumericX;
  let xScaleValues;
  let yScaleValues;
  let xField;
  let yField;
  let groupField;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  if (!xVariable || !yVariable || xVariable.id === yVariable.id) throw new Error(t('chartNeedsTwoNumeric'));
  needsNumericX = true;
  xField = xVariable.name;
  yField = yVariable.name;
  groupField = groupVariable?.name;
  let valid = data.filter((row) => Number.isFinite(Number(row[xVariable.name])) && Number.isFinite(Number(row[yVariable.name])) && row[xVariable.name] !== null && row[yVariable.name] !== null);
  xScaleValues = valid.map((row) => Number(row[xVariable.name]));
  yScaleValues = valid.map((row) => Number(row[yVariable.name]));
  // Several values at the same x (of a group) put together, in the order of x.
  if (options.lineRepeat !== 'none') {
    const { core } = await loadRStats();
    const together = { mean: core.mean, median: core.median, sum: core.sum }[options.lineRepeat];
    const cells = new Map();
    for (const row of valid) {
      const key = JSON.stringify([Number(row[xField]), groupField ? row[groupField] : null]);
      if (cells.has(key)) cells.get(key).push(row); else cells.set(key, [row]);
    }
    valid = [...cells.values()].map((rows) => (rows.length > 1 ? { [xField]: Number(rows[0][xField]), [yField]: together(rows.map((row) => Number(row[yField]))), ...(groupField ? { [groupField]: rows[0][groupField] } : {}) } : rows[0]))
      .sort((a, b) => Number(a[xField]) - Number(b[xField]));
    yScaleValues = valid.map((row) => Number(row[yField]));
  }
  layers = { valid, ...(groupVariable ? { groups: rawGroups(groupVariable, valid) } : {}) };
  return { layers, needsNumericX, xScaleValues, yScaleValues, xField, yField, groupField, xLabel, yLabel };
}

export function draw({ Plot, data, layers, o, r, strokeWidth, opacity, ink, colourField, groupField }) {
  let marks = [];
  const extra = {};
  marks = [
    Plot.line(layers.valid, { x: data.xField, y: data.yField, tip: true, strokeWidth, strokeOpacity: opacity, ...(groupField ? { z: groupField } : {}), ...(colourField ? { stroke: colourField } : { stroke: ink }) }),
    ...(!o.linePoints ? [] : [Plot.dot(layers.valid, shaped({ x: data.xField, y: data.yField, r, fillOpacity: opacity, ...(colourField ? { fill: colourField } : { fill: ink }) }, o.pointShape, o.shapeByGroup && groupField ? groupField : null))]),
  ];
  if (colourField && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
  if (o.shapeByGroup && groupField) extra.symbol = { legend: o.legend, ...(layers.groups ? { domain: layers.groups } : {}) };
  return { marks, extra, yAxis: o.lineReverse ? { reverse: true } : {} };
}

export function table({ layers, xField, yField, xLabel, yLabel }) {
  return { columns: [{ key: xField, label: xLabel }, { key: yField, label: yLabel }], rows: layers.valid };
}
