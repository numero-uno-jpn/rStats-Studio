// Three numeric columns as points in a cube that can be turned; a fourth column can set the size (a bubble chart).
import { loadRStats } from '../../services/rstats.js';
import { chartKindText } from '../../i18n/chart-kinds.js';
import { present, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { drawFrame } from '../projection-3d.js';
import { ellipseShare, longestLine, regionOf, regionRings, silhouette } from '../spread.js';
import { legendMark, svgMark } from '../svg-mark.js';

const MOST = 3000;

/** An axis over all of the values, with round numbers at its ends (rStats.js pretty). */
export function roundAxis(pretty, values, label) {
  const [min, max] = values.reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [Infinity, -Infinity]);
  const ticks = pretty(min === max ? [min - 1, max + 1] : [min, max]);
  return { label, min: ticks[0], max: ticks.at(-1), ticks: ticks.map((at) => ({ at, text: shownNumber(at) })) };
}

export async function data({ data, columnVariables = [], groupVariable, sizeVariable, options, t, locale, resultLocale }) {
  const say = chartKindText(locale ?? resultLocale);
  if (columnVariables.length < 3) throw new Error(say('text.threeColumns'));
  const used = [...columnVariables.slice(0, 3), ...(sizeVariable ? [sizeVariable] : [])];
  const by = groupVariable?.name;
  let rows = data.filter((row) => used.every(({ name }) => present(row[name]) && Number.isFinite(Number(row[name]))) && (!by || present(row[by])));
  if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
  if (sizeVariable && rows.some((row) => Number(row[sizeVariable.name]) < 0)) throw new Error(say('text.notNegative'));
  const groups = by ? groupLevels(groupVariable, rows) : null;
  const all = rows.length;
  const { core } = await loadRStats();
  // For each group or for all: the line along the cloud and the region around it.
  const byGroup = Boolean(by) && options.fitByGroup;
  const spreads = (byGroup ? groups : [null]).map((group) => {
    const columns = used.slice(0, 3).map(({ name }) => (byGroup ? rows.filter((row) => String(row[by]) === group) : rows).map((row) => Number(row[name])));
    return { group, line: options.cubeLine ? longestLine(core, columns) : null, region: options.ellipseLevel !== 'none' ? regionOf(core, columns, ellipseShare(options)) : null };
  });
  const beyond = spreads.flatMap(({ line, region }) => [...(line ?? []), ...regionRings(region).flat()]);
  const [x, y, z] = used.map(({ name, label }, i) => roundAxis(core.pretty, rows.map((row) => Number(row[name])).concat(i < 3 ? beyond.map((point) => point[i]) : []), label || name));
  if (all > MOST) rows = Array.from({ length: MOST }, (_, i) => rows[Math.floor((i * all) / MOST)]);
  const points = rows.map((row) => {
    const [px, py, pz, size] = used.map(({ name }) => Number(row[name]));
    return { x: px, y: py, z: pz, ...(sizeVariable ? { size } : {}), ...(by ? { group: String(row[by]) } : {}) };
  });
  return {
    layers: { points, axes: { x, y, z }, spreads, groups, size: sizeVariable ? sizeVariable.label || sizeVariable.name : '' }, groupField: by, height: 420, xLabel: '', yLabel: '',
    summary: all > MOST ? say('text.somePoints', { shown: MOST, all }) : '',
  };
}

export function draw({ Plot, context, layers, o, r, opacity, ink, colourField, groupColour }) {
  const { points, axes, groups, size, spreads = [] } = layers;
  const largest = size ? points.reduce((most, point) => Math.max(most, point.size), 0) || 1 : 0;
  const mark = svgMark(({ add, ...box }) => {
    const at = drawFrame(add, axes, box, { turn: o.viewTurn, tilt: o.viewTilt, fontSize: o.fontSize, grid: o.grid });
    const path = (list) => list.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join('');
    const styles = spreads.map(({ group }) => (colourField && group !== null ? groupColour(group) : ink));
    spreads.forEach(({ region }, i) => {
      if (!region) return;
      const drawn = regionRings(region).map((ring) => ring.map((point) => at(...point)));
      add('path', { d: `${path(silhouette(region, (point) => at(...point)))}Z`, fill: styles[i], 'fill-opacity': 0.1, stroke: styles[i], 'stroke-width': 1.2 });
      for (const ring of drawn) add('path', { d: path(ring), fill: 'none', stroke: styles[i], 'stroke-opacity': 0.25, 'stroke-width': 0.8 });
    });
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
    spreads.forEach(({ line }, i) => { if (line) add('path', { d: path(line.map((point) => at(...point))), fill: 'none', stroke: styles[i], 'stroke-width': 2.4, 'stroke-linecap': 'round' }); });
  });
  return { marks: [mark, legendMark(Plot)], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 8, marginRight: 8, marginTop: 34, marginBottom: 8, ...(colourField ? { color: { domain: groups, legend: o.legend } } : {}) } };
}

export function table({ layers, groupField }, groupLabel) {
  const { axes, size, points } = layers;
  return { columns: [...(groupField ? [{ key: 'group', label: groupLabel }] : []), ...['x', 'y', 'z'].map((key) => ({ key, label: axes[key].label })), ...(size ? [{ key: 'size', label: size }] : [])], rows: points };
}
