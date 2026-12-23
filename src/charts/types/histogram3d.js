// The histograms of several groups one behind the other, in a cube that can be turned. rStats.js counts (histPlotData).
import { loadRStats, loadRStatsPlot } from '../../services/rstats.js';
import { chartKindText } from '../../i18n/chart-kinds.js';
import { histogramBreaks } from '../chart-layout.js';
import { present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { drawFrame, farSides } from '../projection-3d.js';
import { legendMark, svgMark } from '../svg-mark.js';
import { roundAxis } from './scatter3d.js';

export async function data({ data, xVariable, groupVariable, options, t, resultLocale }) {
  if (!xVariable) throw new Error(t('chartNeedsNumericX'));
  if (!groupVariable) throw new Error(t('chartNeedsX'));
  const rows = data.filter((row) => present(row[xVariable.name]) && Number.isFinite(Number(row[xVariable.name])) && present(row[groupVariable.name]));
  if (!rows.length) throw new Error(t('noNumeric'));
  const values = rows.map((row) => Number(row[xVariable.name]));
  const { histPlotData } = await loadRStatsPlot();
  const whole = histPlotData(values, { breaks: histogramBreaks(values, options) }).layers.bars;
  const edges = [whole[0].x0, ...whole.map(({ x1 }) => x1)];
  const groups = groupLevels(groupVariable, rows);
  const bars = groups.flatMap((group, at) => {
    const own = rows.filter((row) => String(row[groupVariable.name]) === group).map((row) => Number(row[xVariable.name]));
    return histPlotData(own, { breaks: edges }).layers.bars.map(({ x0, x1, count }, cell) => ({ group, at, cell, x0, x1, count, height: options.depthUnit === 'percent' ? (count / own.length) * 100 : count }));
  });
  const { pretty } = (await loadRStats()).core;
  const [min, max] = [edges[0], edges.at(-1)];
  const T = chartKindText(resultLocale);
  const height = options.depthUnit === 'percent' ? '%' : T('text.count');
  return {
    layers: {
      bars, groups, height,
      axes: {
        x: { label: xVariable.label || xVariable.name, min, max, ticks: pretty([min, max]).filter((at) => at >= min && at <= max).map((at) => ({ at, text: shownNumber(at) })) },
        y: { label: groupVariable.label || groupVariable.name, min: -0.5, max: groups.length - 0.5, ticks: groups.map((text, at) => ({ at, text })) },
        z: roundAxis(pretty, [0, ...bars.map((bar) => bar.height)], height),
      },
    },
    groupField: groupVariable.name, height: 420, xLabel: '', yLabel: '',
  };
}

export function draw({ Plot, context, layers, o, opacity, ink, colourField, groupColour }) {
  const { bars, axes, groups, height } = layers;
  const mark = svgMark(({ add, ...box }) => {
    const at = drawFrame(add, axes, box, { turn: o.viewTurn, tilt: o.viewTilt, fontSize: o.fontSize, grid: o.grid });
    const far = farSides(o.viewTurn);
    // From the back to the front: whole rows of groups, and the cells within a row.
    const order = bars.filter((bar) => bar.count).sort((a, b) => Math.sign(far.y) * (b.at - a.at) || Math.sign(far.x) * (b.cell - a.cell));
    const path = (...points) => `M${points.map((point) => { const p = at(...point); return `${p.x.toFixed(2)},${p.y.toFixed(2)}`; }).join('L')}Z`;
    for (const bar of order) {
      const [y0, y1] = [bar.at - o.depthThickness / 2, bar.at + o.depthThickness / 2];
      const [nearX, nearY] = [far.x > 0 ? bar.x0 : bar.x1, far.y > 0 ? y0 : y1];
      const colour = colourField ? groupColour(bar.group) : ink;
      const title = `${bar.group}\n${shownNumber(bar.x0)}–${shownNumber(bar.x1)}: ${shownNumber(bar.height)}${height === '%' ? '%' : ''}`;
      const [z, low] = [bar.height, 0];
      // The sides darker than the top, so that the bars read as solid.
      [
        [path([nearX, y0, low], [nearX, y1, low], [nearX, y1, z], [nearX, y0, z]), 0.35],
        [path([bar.x0, nearY, low], [bar.x1, nearY, low], [bar.x1, nearY, z], [bar.x0, nearY, z]), 0.15],
        [path([bar.x0, y0, z], [bar.x1, y0, z], [bar.x1, y1, z], [bar.x0, y1, z]), 0],
      ].forEach(([d, dark]) => {
        add('path', { d, fill: colour, 'fill-opacity': opacity, stroke: context.colors?.background || 'white', 'stroke-width': 0.6, title });
        if (dark) add('path', { d, fill: 'black', 'fill-opacity': dark * opacity, 'pointer-events': 'none' });
      });
    }
  });
  return { marks: [mark, legendMark(Plot)], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 8, marginRight: 8, marginTop: 34, marginBottom: 8, ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}) } };
}

export function table({ layers }, groupLabel) {
  return { columns: [{ key: 'group', label: groupLabel }, { key: 'x0', label: `${layers.axes.x.label} >` }, { key: 'x1', label: `${layers.axes.x.label} ≤` }, { key: 'height', label: layers.height }], rows: layers.bars };
}
