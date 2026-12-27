// Flows between categories. "sankey": each row is a flow from one place to another; "alluvial": each row passes through
// several columns of categories, from left to right. "chord" shows the flows of the first kind around a circle.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnNames, namesWidth, present, shortened, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { haloText, svgMark } from '../svg-mark.js';

let d3;
const total = (list) => list.reduce((sum, { n }) => sum + n, 0);

function weights(rows, amount, locale) {
  const usable = rows.filter((row) => !amount || (present(row[amount.name]) && Number.isFinite(Number(row[amount.name]))));
  if (amount && usable.some((row) => Number(row[amount.name]) < 0)) throw new Error(chartKindText(locale)('text.notNegative'));
  return usable.map((row) => ({ row, n: amount ? Number(row[amount.name]) : 1 })).filter(({ n }) => n > 0);
}

/** Whether the flows lead back to where they came from (they then have no left and right). */
export function hasLoop(flows) {
  const next = new Map();
  for (const { from, to } of flows) next.set(from, [...(next.get(from) ?? []), to]);
  const state = new Map();
  const visit = (name) => {
    if (state.get(name) === 'open') return true;
    if (state.has(name)) return false;
    state.set(name, 'open');
    const found = (next.get(name) ?? []).some(visit);
    state.set(name, 'done');
    return found;
  };
  return [...next.keys()].some(visit);
}

export async function data({ kind, data, xVariable, groupVariable, yVariable, columnVariables = [], t, locale, resultLocale }) {
  const [T, U] = [chartKindText(resultLocale), chartKindText(locale ?? resultLocale)];
  d3 ??= await import('../d3-layouts.js');
  const headings = { from: T('text.from'), to: T('text.to'), n: yVariable ? yVariable.label || yVariable.name : T('text.count') };
  if (kind === 'alluvial') {
    if (columnVariables.length < 2) throw new Error(U('text.twoColumns'));
    const rows = weights(data.filter((row) => columnVariables.every(({ name }) => present(row[name]))), yVariable, locale ?? resultLocale);
    if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
    const levels = columnVariables.map((column) => groupLevels(column, rows.map(({ row }) => row)));
    const nodes = levels.flatMap((names, column) => names.map((name, order) => ({ id: JSON.stringify([column, name]), name, column, order })));
    // A flow keeps the colour of the first column, so it can be followed to the end.
    const flows = new Map();
    for (const { row, n } of rows) {
      const names = columnVariables.map((column) => String(row[column.name]));
      for (let i = 1; i < names.length; i += 1) {
        const key = JSON.stringify([i, names[i - 1], names[i], names[0]]);
        const flow = flows.get(key) ?? { source: JSON.stringify([i - 1, names[i - 1]]), target: JSON.stringify([i, names[i]]), from: names[i - 1], to: names[i], group: names[0], column: i, n: 0 };
        flow.n += n;
        flows.set(key, flow);
      }
    }
    const list = [...flows.values()].sort((a, b) => a.column - b.column || levels[0].indexOf(a.group) - levels[0].indexOf(b.group));
    return {
      layers: { nodes, flows: list, groups: levels[0], columns: columnNames(columnVariables), headings }, groupField: levels[0].length <= 6 ? '__colour' : undefined,
      height: Math.max(330, Math.max(...levels.map((names) => names.length)) * 34 + 60), xLabel: '', yLabel: '',
    };
  }
  if (!xVariable || !groupVariable || xVariable.id === groupVariable.id) throw new Error(t('chartNeedsX'));
  const sums = new Map();
  for (const { row, n } of weights(data.filter((row) => present(row[xVariable.name]) && present(row[groupVariable.name])), yVariable, locale ?? resultLocale)) {
    const [from, to] = [String(row[xVariable.name]), String(row[groupVariable.name])];
    const key = JSON.stringify([from, to]);
    const flow = sums.get(key) ?? { source: from, target: to, from, to, group: from, n: 0 };
    flow.n += n;
    sums.set(key, flow);
  }
  const flows = [...sums.values()];
  if (!flows.length) throw new Error(t('chartNeedsTwoObservations'));
  const names = [...new Set([...flows.map(({ from }) => from), ...flows.map(({ to }) => to)])];
  if (kind === 'sankey' && hasLoop(flows)) throw new Error(U('text.loop'));
  const groups = kind === 'chord' ? names : [...new Set(flows.map(({ from }) => from))];
  return {
    layers: { nodes: names.map((name) => ({ id: name, name })), flows, groups, headings }, groupField: kind === 'chord' || groups.length <= 6 ? '__colour' : undefined,
    ...(kind === 'chord' ? { height: 480 } : { height: Math.max(330, names.length * 20 + 60) }), xLabel: '', yLabel: '',
  };
}

export function draw({ kind, layers, ...rest }) {
  return kind === 'chord' ? drawChord({ layers, ...rest }) : drawSankey({ kind, layers, ...rest });
}

function drawSankey({ kind, layers, context, o, opacity, ink, groupColour, colourField }) {
  const fs = o.fontSize;
  const { headings, columns } = layers;
  const colour = (name) => (layers.groups.includes(name) ? (colourField ? groupColour(name) : ink) : 'currentColor');
  const mark = svgMark(({ add, left, right, top, bottom }) => {
    const alluvial = kind === 'alluvial';
    const head = columns ? fs * 1.8 : 0;
    const layout = d3.sankey().nodeId((d) => d.id).nodeWidth(o.flowThickness).nodePadding(o.flowGap).extent([[left, top + head], [right, bottom]])
      .nodeAlign(alluvial ? d3.sankeyLeft : d3.sankeyJustify);
    // The categories keep the order of their column.
    if (alluvial) layout.nodeSort((a, b) => a.order - b.order).linkSort(null);
    const { nodes, links } = layout({ nodes: layers.nodes.map((d) => ({ ...d })), links: layers.flows.map((d) => ({ ...d, value: d.n })) });
    const path = d3.sankeyLinkHorizontal();
    // Names stand beside their box, to the right in the left half and to the left in the right half. Two that face each
    // other at the same height share the space between their columns.
    const steps = Math.max(...nodes.map(({ layer }) => layer), 1);
    const between = (right - left - o.flowThickness) / steps - o.flowThickness;
    const startsRight = (node) => node.x0 < (left + right) / 2;
    const height = (node) => (node.y0 + node.y1) / 2;
    const roomOf = (node) => (nodes.some((other) => startsRight(other) !== startsRight(node) && Math.abs(other.layer - node.layer) === 1 && (startsRight(node) ? other.layer > node.layer : other.layer < node.layer) && Math.abs(height(other) - height(node)) < fs * 1.3) ? between / 2 : between) - 10;
    for (const link of links) add('path', { d: path(link), fill: 'none', stroke: colour(link.group), 'stroke-opacity': 0.4 * opacity, 'stroke-width': Math.max(1, link.width), title: `${link.from} → ${link.to}${alluvial && link.column > 1 ? ` (${link.group})` : ''}\n${headings.n}: ${shownNumber(link.n)}` });
    for (const node of nodes) {
      const first = !alluvial || node.column === 0;
      add('rect', { x: node.x0, y: node.y0, width: node.x1 - node.x0, height: Math.max(1, node.y1 - node.y0), fill: first ? colour(node.name) : 'currentColor', 'fill-opacity': first && layers.groups.includes(node.name) ? 1 : 0.65, title: `${node.name}\n${headings.n}: ${shownNumber(node.value)}` });
      const start = startsRight(node);
      const room = roomOf(node);
      const full = `${node.name} (${shownNumber(node.value)})`;
      const text = o.flowValues && namesWidth([full], fs) <= room ? full : node.name;
      add('text', { 'data-text': text === node.name ? 'name' : 'value', x: start ? node.x1 + 6 : node.x0 - 6, y: (node.y0 + node.y1) / 2, dy: '0.35em', 'text-anchor': start ? 'start' : 'end', 'font-size': fs, 'pointer-events': 'none', ...haloText(context.colors?.background) }, shortened(text, fs, room));
    }
    columns?.forEach((name, i) => {
      const x = left + ((right - left - o.flowThickness) * i) / (columns.length - 1) + (i ? (i === columns.length - 1 ? o.flowThickness : o.flowThickness / 2) : 0);
      add('text', { x, y: top + fs, 'text-anchor': i === 0 ? 'start' : i === columns.length - 1 ? 'end' : 'middle', fill: 'currentColor', 'font-size': fs, 'font-weight': 700 }, shortened(name, fs, (right - left) / columns.length));
    });
  });
  return { marks: [mark], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 8, marginRight: 8, marginTop: 36, marginBottom: 12 } };
}

function drawChord({ layers, o, opacity, ink, groupColour, colourField }) {
  const fs = o.fontSize;
  const { nodes, flows, headings } = layers;
  const colour = (name) => (colourField ? groupColour(name) : ink);
  const names = nodes.map(({ name }) => name);
  const mark = svgMark(({ add, left, right, top, bottom }) => {
    const matrix = names.map(() => names.map(() => 0));
    for (const { from, to, n } of flows) matrix[names.indexOf(from)][names.indexOf(to)] = n;
    const room = Math.min((right - left) * 0.25, namesWidth(names, fs) + 14);
    const radius = Math.max(60, Math.min((right - left) / 2 - room, (bottom - top) / 2 - fs * 1.6));
    const centre = `translate(${(left + right) / 2},${(top + bottom) / 2}) rotate(${o.chordRotate})`;
    const chords = d3.chordDirected().padAngle(Math.min(0.06, 2 / names.length)).sortSubgroups((a, b) => b - a)(matrix);
    const width = 14;
    const ribbon = (o.chordArrow ? d3.ribbonArrow().padAngle(1 / radius) : d3.ribbon()).radius(radius - width - 1);
    for (const chord of chords) {
      const [from, to] = [names[chord.source.index], names[chord.target.index]];
      add('path', { d: ribbon(chord), transform: centre, fill: colour(from), 'fill-opacity': 0.55 * opacity, title: `${from} → ${to}\n${headings.n}: ${shownNumber(chord.source.value)}` });
    }
    const arc = d3.arc().innerRadius(radius - width).outerRadius(radius);
    for (const group of chords.groups) {
      const name = names[group.index];
      const [out, into] = [total(flows.filter(({ from }) => from === name)), total(flows.filter(({ to }) => to === name))];
      add('path', { d: arc(group), transform: centre, fill: colour(name), title: `${name}\n${headings.from}: ${shownNumber(out)}\n${headings.to}: ${shownNumber(into)}` });
      const angle = (group.startAngle + group.endAngle) / 2 + (o.chordRotate * Math.PI) / 180;
      const [x, y] = [(left + right) / 2 + Math.sin(angle) * (radius + 8), (top + bottom) / 2 - Math.cos(angle) * (radius + 8)];
      const side = Math.abs(Math.sin(angle)) < 0.2 ? 'middle' : Math.sin(angle) > 0 ? 'start' : 'end';
      add('text', { 'data-text': 'name', x, y: y - Math.cos(angle) * fs * 0.4, dy: '0.35em', 'text-anchor': side, fill: 'currentColor', 'font-size': fs }, side === 'middle' ? name : shortened(name, fs, side === 'start' ? right - x : x - left));
    }
  });
  return { marks: [mark], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 8, marginRight: 8, marginTop: 16, marginBottom: 16 } };
}

export function table({ layers, kind }) {
  const { headings, columns, flows } = layers;
  return {
    columns: [...(kind === 'alluvial' ? [{ key: 'group', label: columns[0] }] : []), { key: 'from', label: headings.from }, { key: 'to', label: headings.to }, { key: 'n', label: headings.n }],
    rows: flows,
  };
}
