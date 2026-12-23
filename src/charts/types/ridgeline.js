// The density of a column for each group, one above the other (rStats.js densityPlotData, mean, median).
import { loadRStats, loadRStatsPlot } from '../../services/rstats.js';
import { groupLevels } from '../chart-values.js';

const present = (value) => value !== null && value !== undefined && value !== '';

export async function data({ data, xVariable, groupVariable, options, t }) {
  if (!xVariable || !groupVariable) throw new Error(t('chartNeedsX'));
  const [x, by] = [xVariable.name, groupVariable.name];
  const usable = data.filter((row) => present(row[x]) && Number.isFinite(Number(row[x])) && present(row[by]));
  const [{ core }, { densityPlotData }] = await Promise.all([loadRStats(), loadRStatsPlot()]);
  let ridges = groupLevels(groupVariable, usable)
    .map((group) => ({ group, values: usable.filter((row) => String(row[by]) === group).map((row) => Number(row[x])) }))
    // A density needs values that differ.
    .filter(({ values }) => new Set(values).size > 1)
    .map(({ group, values }) => ({ group, n: values.length, mean: core.mean(values), median: core.median(values), curve: densityPlotData(values, { adjust: options.bandwidth }).layers.curve }));
  if (!ridges.length) throw new Error(t('chartNeedsTwoObservations'));
  const groups = ridges.map(({ group }) => group);
  if (options.ridgeSort !== 'level') ridges = [...ridges].sort((a, b) => a[options.ridgeSort] - b[options.ridgeSort]);
  if (options.ridgeReverse) ridges.reverse();
  return {
    layers: { ridges, groups }, groupField: by, needsNumericX: true, xScaleValues: ridges.flatMap(({ curve }) => curve.map((point) => point.x)),
    xLabel: xVariable.label || xVariable.name, yLabel: groupVariable.label || groupVariable.name,
  };
}

export function draw({ Plot, context, layers, o, strokeWidth, opacity, ink, colourField }) {
  const { ridges } = layers;
  const peak = Math.max(...ridges.flatMap(({ curve }) => curve.map((point) => point.y)));
  // A ridge may rise over the ones above it: 0 keeps each in its own line, near 1 it reaches over several.
  const rise = 0.92 / (1 - Math.min(0.95, o.ridgeOverlap) * 0.8);
  const base = (index) => ridges.length - 1 - index;
  const colour = (channel) => ({ [channel]: colourField ? 'group' : ink });
  const longest = Math.max(...ridges.map(({ group }) => [...group].reduce((sum, letter) => sum + (letter.charCodeAt(0) > 0x2e80 ? 1 : 0.58), 0)));
  return {
    // From the top down, so that each ridge covers the one behind it.
    marks: ridges.flatMap(({ group, curve }, index) => {
      const points = curve.map((point) => ({ x: point.x, group, base: base(index), top: base(index) + (point.y / peak) * rise }));
      const area = { x: 'x', y1: 'base', y2: 'top' };
      return [
        ...(o.ridgeFill === 'none' ? [] : [Plot.areaY(points, { ...area, fill: context.colors?.background || 'white', fillOpacity: o.ridgeFill === 'background' ? 1 : 0.6 })]),
        ...(o.ridgeFill === 'line' ? [Plot.areaY(points, { ...area, ...colour('fill'), fillOpacity: 0.4 * opacity })] : []),
        Plot.line(points, { x: 'x', y: 'top', z: null, ...colour('stroke'), strokeWidth }),
      ];
    }),
    yAxis: { type: 'linear', nice: false, domain: [-0.05, ridges.length - 1 + Math.max(1, rise) + 0.05], ticks: ridges.map((_, index) => base(index)), tickFormat: (at) => ridges[ridges.length - 1 - at]?.group ?? '', labelArrow: 'none' },
    extra: { marginLeft: Math.round(Math.min(240, 28 + longest * o.fontSize)), ...(colourField ? { color: { domain: layers.groups, legend: false } } : {}) },
  };
}

export function table({ layers, yLabel }) {
  return { columns: [{ key: 'group', label: yLabel }, { key: 'n', label: 'n' }, { key: 'mean', label: 'x̄' }, { key: 'median', label: 'Q2' }], rows: layers.ridges };
}
