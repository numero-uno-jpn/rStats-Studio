// Mosaic plot: a column per category of X, as wide as its share of the rows, divided by the shares of the groups.
import { readable } from '../theme-colors.js';
import { asColumn, groupLevels } from '../chart-values.js';

const total = (values) => values.reduce((sum, value) => sum + value, 0);

/** The rectangles of a table of counts, counts[category][group]. */
export function mosaicLayers(categories, groups, counts) {
  const widths = counts.map(total);
  const all = total(widths) || 1;
  let left = 0;
  const columns = categories.map((x, i) => { const x1 = left; left += (100 * widths[i]) / all; return { x, x1, x2: left, n: widths[i] }; });
  const cells = columns.flatMap(({ x, x1, x2, n }, i) => {
    let bottom = 0;
    return n ? groups.map((group, g) => { const y1 = bottom; bottom += (100 * counts[i][g]) / n; return { x, group, x1, x2, y1, y2: bottom, y: (100 * counts[i][g]) / n, n: counts[i][g] }; }) : [];
  });
  return { cells, columns: columns.filter(({ n }) => n), order: categories, groups };
}

export async function data({ data, xVariable, groupVariable, t }) {
  if (!xVariable || !groupVariable || xVariable.id === groupVariable.id) throw new Error(t('chartNeedsX'));
  const present = (value) => value !== null && value !== undefined && value !== '';
  const rows = data.filter((row) => present(row[xVariable.name]) && present(row[groupVariable.name]));
  const categories = groupLevels(xVariable, rows);
  const groups = groupLevels(groupVariable, rows);
  const counts = categories.map(() => groups.map(() => 0));
  for (const row of rows) counts[categories.indexOf(String(row[xVariable.name]))][groups.indexOf(String(row[groupVariable.name]))] += 1;
  return { layers: mosaicLayers(categories, groups, counts), xLabel: xVariable.label || xVariable.name, yLabel: '%', groupField: groupVariable.name, targetRows: rows, targetColumns: { x: asColumn(xVariable), group: asColumn(groupVariable) } };
}

export function draw({ Plot, groupColour, layers, o, opacity, colourField, ink }) {
  const marks = [
    Plot.rect(layers.cells, { x1: 'x1', x2: 'x2', y1: 'y1', y2: 'y2', fill: colourField ? 'group' : ink, fillOpacity: opacity, inset: 1, channels: { n: 'n' }, tip: true }),
    Plot.text(layers.cells.filter((cell) => cell.x2 - cell.x1 > 8 && cell.y > 7), { x: (d) => (d.x1 + d.x2) / 2, y: (d) => (d.y1 + d.y2) / 2, text: (d) => `${d.n} (${d.y.toFixed(0)}%)`, className: 'figure-value', fill: (d) => readable(groupColour(d.group)) }),
    Plot.axisX(layers.columns.map((column) => (column.x1 + column.x2) / 2), { tickSize: 0, labelAnchor: 'center', labelArrow: 'none', text: layers.columns.map((column) => column.x) }),
  ];
  return { marks, xAxis: { domain: [0, 100], grid: false }, extra: { y: null, ...(colourField ? { color: { domain: layers.groups, legend: o.legend } } : {}) } };
}

export function table({ layers, xLabel }, groupLabel) {
  return { columns: [{ key: 'x', label: xLabel }, { key: 'group', label: groupLabel }, { key: 'n', label: 'n' }, { key: 'y', label: '%' }], rows: layers.cells };
}
