// Line chart of two numeric columns, also by group.
import { rawGroups, shaped } from '../chart-values.js';

export async function data({ data, xVariable, yVariable, groupVariable, t }) {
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
  const valid = data.filter((row) => Number.isFinite(Number(row[xVariable.name])) && Number.isFinite(Number(row[yVariable.name])) && row[xVariable.name] !== null && row[yVariable.name] !== null);
  xScaleValues = valid.map((row) => Number(row[xVariable.name]));
  yScaleValues = valid.map((row) => Number(row[yVariable.name]));
  layers = { valid, ...(groupVariable ? { groups: rawGroups(groupVariable, valid) } : {}) };
  return { layers, needsNumericX, xScaleValues, yScaleValues, xField, yField, groupField, xLabel, yLabel };
}

export function draw({ Plot, data, layers, o, r, strokeWidth, opacity, ink, colourField, groupField }) {
  let marks = [];
  const extra = {};
  marks = [
    Plot.line(layers.valid, { x: data.xField, y: data.yField, tip: true, strokeWidth, strokeOpacity: opacity, ...(groupField ? { z: groupField } : {}), ...(colourField ? { stroke: colourField } : { stroke: ink }) }),
    Plot.dot(layers.valid, shaped({ x: data.xField, y: data.yField, r, fillOpacity: opacity, ...(colourField ? { fill: colourField } : { fill: ink }) }, o.pointShape, o.shapeByGroup && groupField ? groupField : null)),
  ];
  if (colourField && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
  if (o.shapeByGroup && groupField) extra.symbol = { legend: o.legend, ...(layers.groups ? { domain: layers.groups } : {}) };
  return { marks, extra };
}

export function table({ layers, xField, yField, xLabel, yLabel }) {
  return { columns: [{ key: xField, label: xLabel }, { key: yField, label: yLabel }], rows: layers.valid };
}
