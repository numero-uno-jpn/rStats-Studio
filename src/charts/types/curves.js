// Density, empirical distribution and Q–Q plots of a column, also by group (rStats.js densityPlotData, ecdfPlotData, qqPlotData).
import { loadRStats, loadRStatsPlot } from '../../services/rstats.js';
import { groupLevels, shaped } from '../chart-values.js';

export async function data({ kind, data, xVariable, yVariable, groupVariable, options, t, rt }) {
  let layers;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  let needsNumericX;
  let xScaleValues;
  let yScaleValues;
  let groupField;
  let summary;
  if (!xVariable) throw new Error(t('chartNeedsNumericX'));
  // With groups, rStats.js computes each group's curve, steps or Q–Q points (groups of fewer than two values are
  // left out); each point carries its group.
  const xName = xVariable.name;
  const groupName = groupVariable?.name;
  const present = (value) => value !== null && value !== undefined && value !== '';
  const usable = data.filter((row) => present(row[xName]) && Number.isFinite(Number(row[xName])) && (!groupName || present(row[groupName])));
  const values = usable.map((row) => Number(row[xName]));
  if (values.length < 2) throw new Error(t('chartNeedsTwoObservations'));
  const sets = groupName
    ? groupLevels(groupVariable, usable).map((group) => ({ group, values: usable.filter((row) => String(row[groupName]) === group).map((row) => Number(row[xName])) })).filter((set) => set.values.length >= 2)
    : [{ group: null, values }];
  if (!sets.length) throw new Error(t('chartNeedsTwoObservations'));
  xScaleValues = sets.flatMap((set) => set.values);
  const rStatsPlotModule = await loadRStatsPlot();
  const compute = kind === 'density' ? rStatsPlotModule.densityPlotData : kind === 'ecdf' ? rStatsPlotModule.ecdfPlotData : rStatsPlotModule.qqPlotData;
  const results = sets.map((set) => ({ ...set, plotData: compute(set.values) }));
  const plotData = results[0].plotData;
  const tagged = (layer) => results.flatMap(({ group, plotData: groupData }) => (group === null ? groupData.layers[layer] : groupData.layers[layer].map((point) => ({ ...point, group }))));
  if (kind === 'density') {
    layers = { curve: tagged('curve') };
    yScaleValues = layers.curve.map((point) => Number(point.y));
    if (options.normalReference) {
      const api = await loadRStats();
      // The normal reference of each group, from its mean and SD (rStats.js mean / sd / dnorm).
      const references = results.map(({ group, values: groupValues, plotData: groupData }) => {
        const mean = api.core.mean(groupValues);
        const sd = api.core.sd(groupValues);
        if (!Number.isFinite(mean) || !Number.isFinite(sd) || !(sd > 0)) return null;
        return { mean, sd, points: groupData.layers.curve.map((point) => ({ x: point.x, y: api.core.dnorm(point.x, { mean, sd }), ...(group === null ? {} : { group }) })) };
      });
      const drawn = references.filter(Boolean);
      if (drawn.length) {
        layers.reference = drawn.flatMap((reference) => reference.points);
        yScaleValues.push(...layers.reference.map((point) => point.y));
        summary = rt('normalReferenceDescription') + (results.length === 1 ? ' (mean = ' + drawn[0].mean.toPrecision(4) + ', SD = ' + drawn[0].sd.toPrecision(4) + ')' : '');
      } else {
        summary = rt('normalReferenceUnavailable');
      }
    }
    yLabel = plotData.meta?.yLabel || rt('density');
  } else if (kind === 'ecdf') {
    layers = { steps: tagged('steps') };
    yScaleValues = layers.steps.map((point) => Number(point.y));
    yLabel = plotData.meta?.yLabel || rt('cumulativeProbability');
  } else {
    layers = { points: tagged('points'), line: tagged('line') };
    xScaleValues = layers.points.map((point) => Number(point.x));
    yScaleValues = layers.points.map((point) => Number(point.y));
    xLabel = rt('theoreticalQuantile');
    yLabel = xVariable.label || xVariable.name;
  }
  if (groupName) {
    layers.groups = results.map((result) => result.group);
    groupField = groupName;
  }
  needsNumericX = true;
  return { layers, xLabel, yLabel, needsNumericX, xScaleValues, yScaleValues, groupField, summary };
}

export function draw({ Plot, kind, layers, o, r, strokeWidth, opacity, ink, colourField, groupField }) {
  let marks = [];
  const extra = {};
  if (['density', 'ecdf', 'qq'].includes(kind) && groupField) {
    // Groups (each point has its group): one curve, staircase or set of points (with its line) per group.
    const z = { z: 'group' };
    const stroke = colourField ? { stroke: 'group' } : { stroke: ink };
    const fill = colourField ? { fill: 'group' } : { fill: ink };
    if (kind === 'density') {
      marks = [
        Plot.areaY(layers.curve, { x: 'x', y: 'y', ...z, ...fill, fillOpacity: 0.08 * opacity }),
        Plot.line(layers.curve, { x: 'x', y: 'y', ...z, tip: true, ...stroke, strokeWidth, strokeOpacity: opacity }),
        ...(layers.reference ? [Plot.line(layers.reference, { x: 'x', y: 'y', ...z, ...(colourField ? stroke : { stroke: 'currentColor' }), strokeDasharray: '5,4', strokeOpacity: 0.7 * opacity, strokeWidth })] : []),
      ];
    } else if (kind === 'ecdf') {
      marks = [Plot.line(layers.steps, { x: 'x', y: 'y', ...z, curve: 'step-after', tip: true, ...stroke, strokeWidth, strokeOpacity: opacity })];
    } else {
      marks = [Plot.dot(layers.points, shaped({ x: 'x', y: 'y', tip: true, r, ...fill, fillOpacity: opacity, strokeOpacity: opacity }, o.pointShape)), Plot.line(layers.line, { x: 'x', y: 'y', ...z, ...(colourField ? stroke : { stroke: 'currentColor' }), strokeWidth })];
    }
    if (colourField) extra.color = { domain: layers.groups, legend: o.legend };
  } else if (kind === 'density') {
    marks = [
      Plot.areaY(layers.curve, { x: 'x', y: 'y', fill: ink, fillOpacity: 0.12 * opacity }),
      Plot.line(layers.curve, { x: 'x', y: 'y', tip: true, stroke: ink, strokeWidth, strokeOpacity: opacity }),
      ...(layers.reference ? [Plot.line(layers.reference, { x: 'x', y: 'y', stroke: 'currentColor', strokeDasharray: '5,4', strokeOpacity: 0.7 * opacity, strokeWidth })] : []),
    ];
  } else if (kind === 'ecdf') {
    marks = [Plot.line(layers.steps, { x: 'x', y: 'y', curve: 'step-after', tip: true, stroke: ink, strokeWidth, strokeOpacity: opacity })];
  } else if (kind === 'qq') {
    marks = [Plot.dot(layers.points, shaped({ x: 'x', y: 'y', tip: true, r, fill: ink, fillOpacity: opacity, strokeOpacity: opacity }, o.pointShape)), Plot.line(layers.line, { x: 'x', y: 'y', stroke: 'currentColor', strokeWidth })];
  }
  return { marks, extra };
}

export function table({ groupField, layers, xLabel, yLabel }, groupLabel) {
  return { columns: [...(groupField ? [{ key: 'group', label: groupLabel }] : []), { key: 'x', label: xLabel }, { key: 'y', label: yLabel }], rows: layers.curve ?? layers.steps ?? layers.points };
}
