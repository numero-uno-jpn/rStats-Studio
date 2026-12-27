// The shares of nested categories as rectangles: the first column outside, the next ones within it.
import { chartKindText } from '../../i18n/chart-kinds.js';
import { columnNames, namesWidth, present, shortened, shownNumber } from '../chart-names.js';
import { groupLevels } from '../chart-values.js';
import { svgMark } from '../svg-mark.js';
import { readable } from '../theme-colors.js';

let d3;

export async function data({ data, columnVariables = [], yVariable, t, locale, resultLocale }) {
  if (!columnVariables.length) throw new Error(t('chartNeedsX'));
  d3 ??= await import('../d3-layouts.js');
  const usable = data.filter((row) => columnVariables.every(({ name }) => present(row[name])) && (!yVariable || (present(row[yVariable.name]) && Number.isFinite(Number(row[yVariable.name])))));
  const root = { name: '', children: new Map() };
  let total = 0;
  for (const row of usable) {
    const n = yVariable ? Number(row[yVariable.name]) : 1;
    if (n < 0) throw new Error(chartKindText(locale ?? resultLocale)('text.notNegative'));
    total += n;
    let node = root;
    for (const { name } of columnVariables) {
      const key = String(row[name]);
      if (!node.children.has(key)) node.children.set(key, { name: key, children: new Map(), n: 0 });
      node = node.children.get(key);
    }
    node.n += n;
  }
  if (!(total > 0)) throw new Error(t('chartNeedsTwoObservations'));
  const plain = ({ name, children, n }) => (children.size ? { name, children: [...children.values()].map(plain) } : { name, n });
  const leaves = [];
  const collect = (node, path) => (node.children ? node.children.forEach((child) => collect(child, [...path, child.name])) : leaves.push({ ...Object.fromEntries(path.map((name, i) => [`level${i}`, name])), n: node.n, percent: (100 * node.n) / total }));
  const tree = plain(root);
  collect(tree, []);
  leaves.sort((a, b) => b.n - a.n);
  const groups = groupLevels(columnVariables[0], usable);
  return {
    layers: { tree, leaves, total, groups, headings: { levels: columnNames(columnVariables), n: yVariable ? yVariable.label || yVariable.name : chartKindText(resultLocale)('text.count') } },
    // The rectangles have their names on them; more of them than colours are drawn in one.
    groupField: groups.length <= 6 ? '__colour' : undefined, xLabel: '', yLabel: '',
  };
}

export function draw({ layers, context, o, opacity, ink, groupColour, colourField }) {
  const { tree, total } = layers;
  const fs = o.fontSize;
  const background = context.colors?.background || 'white';
  const mark = svgMark(({ add, left, right, top, bottom }) => {
    const root = d3.hierarchy(tree).sum((d) => d.n ?? 0).sort((a, b) => b.value - a.value);
    d3.treemap().size([right - left, bottom - top]).paddingInner(2).paddingTop((d) => (d.depth && d.children ? fs + 6 : 0)).round(true)(root);
    for (const node of root.descendants().slice(1)) {
      const first = node.ancestors().at(-2).data.name;
      const colour = colourField ? groupColour(first) : ink;
      const [w, h] = [node.x1 - node.x0, node.y1 - node.y0];
      if (w <= 0 || h <= 0) continue;
      const percent = `${((100 * node.value) / total).toFixed(1)}%`;
      const path = node.ancestors().reverse().slice(1).map(({ data }) => data.name).join(' › ');
      const inner = Boolean(node.children);
      add('rect', { x: left + node.x0, y: top + node.y0, width: w, height: h, fill: inner ? background : colour, 'fill-opacity': inner ? 1 : opacity, stroke: inner ? colour : 'none', title: `${path}\n${layers.headings.n}: ${shownNumber(node.value)} (${percent})` });
      const fill = inner || opacity <= 0.6 ? 'currentColor' : readable(colour);
      const write = (text, line, weight) => {
        if (h < (line + 1) * fs * 1.25 + 2) return;
        const shown = shortened(text, fs, w - 8);
        if (shown) add('text', { 'data-text': text === node.data.name ? 'name' : 'value', 'text-anchor': 'start', x: left + node.x0 + 4, y: top + node.y0 + fs + 2 + line * fs * 1.25, fill, 'font-size': fs, 'font-weight': weight, 'pointer-events': 'none' }, shown);
      };
      const values = `${shownNumber(node.value)} (${percent})`;
      if (inner) write([...(o.treemapValues ? [`${node.data.name}  ${values}`, `${node.data.name}  ${shownNumber(node.value)}`] : []), node.data.name].find((text) => namesWidth([text], fs) <= w - 8) ?? node.data.name, 0, 700);
      else {
        write(node.data.name, 0, 600);
        if (o.treemapValues) write(namesWidth([values], fs) <= w - 8 ? values : shownNumber(node.value), 1);
      }
    }
  });
  return { marks: [mark], xAxis: { axis: null }, yAxis: { axis: null }, extra: { grid: false, marginLeft: 2, marginRight: 2, marginTop: 36, marginBottom: 4 } };
}

export function table({ layers }) {
  return { columns: [...layers.headings.levels.map((label, i) => ({ key: `level${i}`, label })), { key: 'n', label: layers.headings.n }, { key: 'percent', label: '%' }], rows: layers.leaves };
}
