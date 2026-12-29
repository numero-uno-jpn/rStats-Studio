// Box plots per category and group, with points, means, notches and violins (rStats.js boxplotData).
import { loadRStats, loadRStatsPlot } from '../../services/rstats.js';
import { beeswarmOffsets, jitterOffsets } from '../chart-layout.js';
import { asColumn, groupLevels, hasMissing, shaped } from '../chart-values.js';
import { limitsOf } from '../../services/limits.js';

export async function data({ data, xVariable, yVariable, groupVariable, xCategorical, options, t, rt }) {
  let layers;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yScaleValues;
  let groupField;
  let targetRows;
  const targetColumns = {};
  let yLabel = yVariable?.label || yVariable?.name || '';
  if (!yVariable) throw new Error(t('noNumeric'));
  // The boxes: one per group (the group column on the x axis), one per category of the X column, or — with both —
  // the groups side by side within each category. Categories and groups in the columns' own order.
  const yName = yVariable.name;
  const category = xVariable && xCategorical && xVariable.id !== groupVariable?.id ? xVariable : null;
  const present = (value) => value !== null && value !== undefined && value !== '';
  const valid = data.filter((row) => row[yName] !== null && Number.isFinite(Number(row[yName])) && (!category || present(row[category.name])) && (!groupVariable || present(row[groupVariable.name])));
  if (!valid.length) throw new Error(t('chartNeedsTwoObservations'));
  const rStatsPlotModule = await loadRStatsPlot();
  const groups = groupVariable ? groupLevels(groupVariable, valid) : [];
  const categories = category ? groupLevels(category, valid) : groups.length ? groups : [rt('allObservations')];
  const dodged = Boolean(category && groups.length);
  const cellOf = (row) => {
    const group = groups.length ? String(row[groupVariable.name]) : null;
    return { x: category ? String(row[category.name]) : group ?? categories[0], group };
  };
  const cells = categories.flatMap((x) => (dodged ? groups : [category ? null : groups.length ? x : null]).map((group) => ({ x, group, key: JSON.stringify([x, group]) })))
    .map((cell) => ({ ...cell, values: valid.filter((row) => { const at = cellOf(row); return at.x === cell.x && at.group === cell.group; }).map((row) => Number(row[yName])) }))
    .filter((cell) => cell.values.length);
  const byKey = new Map(cells.map((cell) => [cell.key, cell]));
  // rStats.js computes the boxes (whiskers at 1.5 IQR, or coef 0 for minimum to maximum), notches, densities and
  // means of each cell; Studio only places the points across their box (charts/chart-layout.js).
  const settings = options;
  const boxData = rStatsPlotModule.boxplotData(Object.fromEntries(cells.map((cell) => [cell.key, cell.values])), { coef: settings.whisker === 'range' ? 0 : 1.5 });
  const place = (item) => { const cell = byKey.get(item.group); return { ...item, x: cell.x, group: cell.group }; };
  const boxes = boxData.layers.boxes.map(place);
  const outliers = boxData.layers.outliers.map(place);
  yScaleValues = boxes.flatMap((box) => [box.lower, box.q1, box.median, box.q3, box.upper]).concat(outliers.map((point) => point.y));
  layers = { boxes, outliers, categories, groups: groups.length ? groups : null, dodged };
  if (settings.boxPoints === 'all') {
    const half = 0.28;
    layers.points = cells.flatMap(({ x, group, values }) => {
      const offsets = settings.pointLayout === 'beeswarm' ? beeswarmOffsets(values, half) : jitterOffsets(values.length, half * settings.jitterWidth);
      return values.map((y, index) => ({ x, group, offset: offsets[index], y }));
    });
  }
  if (settings.boxMean !== 'none') {
    const api = await loadRStats();
    layers.means = cells.map(({ x, group, values }) => ({ x, group, mean: api.core.mean(values), sd: api.core.sd(values) }))
      .filter((item) => Number.isFinite(item.mean));
    if (settings.boxMean === 'meanSd') yScaleValues.push(...layers.means.filter((item) => Number.isFinite(item.sd)).flatMap((item) => [item.mean - item.sd, item.mean + item.sd]));
  }
  if (settings.violin) {
    const curves = cells.filter(({ values }) => values.length >= 2)
      .map(({ x, group, values }) => ({ x, group, curve: rStatsPlotModule.densityPlotData(values).layers.curve }));
    const peak = limitsOf([0], ...curves.map(({ curve }) => curve.map((point) => point.y)))[1];
    if (peak > 0) {
      layers.violin = curves.flatMap(({ x, group, curve }) => curve.map((point) => ({ x, group, y: point.x, half: (point.y / peak) * 0.42 })));
      for (const point of layers.violin) yScaleValues.push(point.y);
    }
  }
  groupField = groups.length ? groupVariable.name : undefined;
  targetRows = valid;
  if (category) targetColumns.x = asColumn(category);
  if (groups.length) targetColumns.group = asColumn(groupVariable);
  if (hasMissing(yVariable, data)) targetColumns.y = asColumn(yVariable);
  xLabel = category ? (category.label || category.name) : groups.length ? (groupVariable.label || groupVariable.name) : rt('allObservations');
  return { layers, xLabel, yScaleValues, groupField, targetRows, targetColumns, yLabel };
}

export function draw({ P, within, context, layers, o, r, strokeWidth, opacity, ink, colourField, horizontal }) {
  let marks = [];
  let xAxis = {};
  const extra = {};
  // Categories sit at 0, 1, 2, … on the x axis (the X column's, or the groups' without one); with both, the groups
  // side by side within each category. Points (and violins) are spread across their box, scaled with its width.
  const categories = layers.categories ?? layers.groups ?? [...new Set(layers.boxes.map((box) => box.group))];
  const groups = layers.dodged ? layers.groups : [null];
  const k = groups.length;
  const slot = 0.8 / k;
  const half = k > 1 ? slot * 0.38 : 0.3;
  const spread = half / 0.3;
  const at = (d) => categories.indexOf(d.x ?? d.group) + (k > 1 ? (groups.indexOf(d.group) - (k - 1) / 2) * slot : 0);
  const colour = colourField ? { fill: 'group' } : { fill: ink };
  const outline = colourField ? { stroke: 'group' } : { stroke: ink };
  const boxes = layers.boxes.map((box) => ({ ...box, xi: at(box) }));
  marks = [
    ...(layers.violin ? [P.areaX(layers.violin, { y: 'y', x1: (d) => at(d) - d.half * spread, x2: (d) => at(d) + d.half * spread, z: (d) => JSON.stringify([d.x, d.group]), ...colour, fillOpacity: 0.18 * opacity, curve: 'basis' })] : []),
    P.ruleX(boxes, { x: 'xi', y1: 'lower', y2: 'upper', ...outline, strokeWidth }),
    P.rect(boxes, { x1: (d) => d.xi - half, x2: (d) => d.xi + half, y1: 'q1', y2: 'q3', ...colour, fillOpacity: 0.16 * opacity, ...outline, strokeWidth, tip: true }),
    ...(o.notch ? [P.rect(boxes.filter((d) => Number.isFinite(d.notchLower) && Number.isFinite(d.notchUpper)), { x1: (d) => d.xi - half * 0.55, x2: (d) => d.xi + half * 0.55, y1: 'notchLower', y2: 'notchUpper', fill: 'currentColor', fillOpacity: 0.22 * opacity })] : []),
    P.ruleY(boxes.filter((d) => within.y(d.median)), { y: 'median', x1: (d) => d.xi - half, x2: (d) => d.xi + half, stroke: 'currentColor', strokeWidth: strokeWidth + 1 }),
    ...(o.boxPoints === 'all' && layers.points ? [P.dot(layers.points, shaped({ x: (d) => at(d) + d.offset * spread, y: 'y', r, ...colour, fillOpacity: 0.55 * opacity }, o.pointShape))] : []),
    ...(o.boxPoints === 'outliers' ? [P.dot(layers.outliers, shaped({ x: at, y: 'y', r, ...colour, fillOpacity: opacity }, o.pointShape))] : []),
    ...(layers.means && o.boxMean !== 'none' ? [P.dot(layers.means, { x: at, y: 'mean', symbol: 'diamond', r: r + 2, fill: context.colors?.background || 'white', stroke: 'currentColor', strokeWidth: 1.5, tip: true })] : []),
    ...(layers.means && o.boxMean === 'meanSd' ? [P.ruleX(layers.means.filter((d) => Number.isFinite(d.sd)), { x: (d) => at(d) + half + 0.08 * spread, y1: (d) => d.mean - d.sd, y2: (d) => d.mean + d.sd, stroke: 'currentColor', strokeWidth })] : []),
  ];
  xAxis = { domain: [-0.6, categories.length - 0.4], ticks: categories.map((_, index) => index), tickFormat: (index) => categories[index] ?? '', ...(horizontal ? { reverse: true, labelArrow: 'none' } : {}) };
  if (colourField && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
  return { marks, xAxis, extra };
}

export function table({ layers, xLabel, yLabel }, groupLabel) {
  return { columns: [{ key: 'x', label: xLabel }, ...(layers.dodged ? [{ key: 'group', label: groupLabel }] : []), { key: 'median', label: yLabel }], rows: layers.boxes };
}
