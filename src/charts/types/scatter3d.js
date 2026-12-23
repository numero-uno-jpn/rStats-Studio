// Three numeric columns as points in a cube that can be turned; a fourth column can set the size (a bubble chart).
import { loadRStats } from '../../services/rstats.js';
import { chartKindText } from '../../i18n/chart-kinds.js';
import { present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { drawFrame } from '../projection-3d.js';
import { legendMark, svgMark } from '../svg-mark.js';

const MOST = 3000;

/** An axis over all of the values, with round numbers at its ends (rStats.js pretty). */
export function roundAxis(pretty, values, label) {
  const [min, max] = values.reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [Infinity, -Infinity]);
  const ticks = pretty(min === max ? [min - 1, max + 1] : [min, max]);
  return { label, min: ticks[0], max: ticks.at(-1), ticks: ticks.map((at) => ({ at, text: shownNumber(at) })) };
}

export async function data({ data, columnVariables = [], groupVariable, sizeVariable, t, locale, resultLocale }) {
  const say = chartKindText(locale ?? resultLocale);
  if (columnVariables.length < 3) throw new Error(say('text.threeColumns'));
  const used = [...columnVariables.slice(0, 3), ...(sizeVariable ? [sizeVariable] : [])];
  const by = groupVariable?.name;
  let rows = data.filter((row) => used.every(({ name }) => present(row[name]) && Number.isFinite(Number(row[name]))) && (!by || present(row[by])));
  if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
  if (sizeVariable && rows.some((row) => Number(row[sizeVariable.name]) < 0)) throw new Error(say('text.notNegative'));
  const groups = by ? groupLevels(groupVariable, rows) : null;
  const all = rows.length;
  const { pretty } = (await loadRStats()).core;
  const [x, y, z] = used.map(({ name, label }) => roundAxis(pretty, rows.map((row) => Number(row[name])), label || name));
  if (all > MOST) rows = Array.from({ length: MOST }, (_, i) => rows[Math.floor((i * all) / MOST)]);
  const points = rows.map((row) => {
    const [px, py, pz, size] = used.map(({ name }) => Number(row[name]));
    return { x: px, y: py, z: pz, ...(sizeVariable ? { size } : {}), ...(by ? { group: String(row[by]) } : {}) };
  });
  return {
    layers: { points, axes: { x, y, z }, groups, size: sizeVariable ? sizeVariable.label || sizeVariable.name : '' }, groupField: by, height: 420, xLabel: '', yLabel: '',
    summary: all > MOST ? say('text.somePoints', { shown: MOST, all }) : '',
  };
}

export function draw({ Plot, context, layers, o, r, opacity, ink, colourField, groupColour }) {
  const { points, axes, groups, size } = layers;
  const largest = size ? points.reduce((most, point) => Math.max(most, point.size), 0) || 1 : 0;
  const mark = svgMark(({ add, ...box }) => {
    const at = drawFrame(add, axes, box, { turn: o.viewTurn, tilt: o.viewTilt, fontSize: o.fontSize, grid: o.grid });
    const placed = points.map((point) => ({ ...point, p: at(point.x, point.y, point.z) })).sort((a, b) => b.p.depth - a.p.depth);
    for (const { p, ...point } of placed) {
      const colour = colourField ? groupColour(point.group) : ink;
      if (o.viewDrop) {
        const floor = at(point.x, point.y, axes.z.min);
        add('path', { d: `M${p.x.toFixed(2)},${p.y.toFixed(2)}L${floor.x.toFixed(2)},${floor.y.toFixed(2)}`, stroke: colour, 'stroke-opacity': 0.4, fill: 'none' });
      }
      add('circle', {
        cx: p.x.toFixed(2), cy: p.y.toFixed(2), r: size ? Math.max(1.5, Math.sqrt(point.size / largest) * (10 + r * 2)).toFixed(2) : r + 1, fill: colour, 'fill-opacity': opacity * (size ? 0.6 : 0.85),
        stroke: context.colors?.background || 'white', 'stroke-width': 0.8,
        title: [...(point.group ? [point.group] : []), ...['x', 'y', 'z'].map((key) => `${axes[key].label}: ${shownNumber(point[key])}`), ...(size ? [`${size}: ${shownNumber(point.size)}`] : [])].join('\n'),
      });
    }
  });
  return { marks: [mark, legendMark(Plot)], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 8, marginRight: 8, marginTop: 34, marginBottom: 8, ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}) } };
}

export function table({ layers, groupField }, groupLabel) {
  const { axes, size, points } = layers;
  return { columns: [...(groupField ? [{ key: 'group', label: groupLabel }] : []), ...['x', 'y', 'z'].map((key) => ({ key, label: axes[key].label })), ...(size ? [{ key: 'size', label: size }] : [])], rows: points };
}
