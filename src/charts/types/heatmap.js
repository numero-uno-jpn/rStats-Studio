// Heat map of a value per pair of categories: counts, or the mean of a column (rStats.js); the figures of a result give
// their own values (standardized residuals, agreement, correlations), with `diverging` for values around zero.
import { namesWidth } from '../chart-names.js';
import { loadRStats } from '../../services/rstats.js';
import { asColumn, groupLevels } from '../chart-values.js';
import { orderedColor, readable } from '../theme-colors.js';
import { limitsOf } from '../../services/limits.js';

export async function data({ data, xVariable, groupVariable, yVariable, options, t, rt }) {
  if (!xVariable || !groupVariable || xVariable.id === groupVariable.id) throw new Error(t('chartNeedsX'));
  const present = (value) => value !== null && value !== undefined && value !== '';
  // The mean, median or sum of a column where one is chosen.
  const means = options.heatValue === 'mean' || Boolean(yVariable);
  if (means && !yVariable) throw new Error(t('noNumeric'));
  const rows = data.filter((row) => present(row[xVariable.name]) && present(row[groupVariable.name]) && (!means || (present(row[yVariable.name]) && Number.isFinite(Number(row[yVariable.name])))));
  if (!rows.length) throw new Error(t('chartNeedsTwoObservations'));
  let order = groupLevels(xVariable, rows);
  let groups = groupLevels(groupVariable, rows);
  const api = means ? await loadRStats() : null;
  const stat = (cell) => {
    const values = cell.map((row) => Number(row[yVariable.name]));
    return options.heatStat === 'sum' ? values.reduce((sum, value) => sum + value, 0) : api.core[options.heatStat === 'median' ? 'median' : 'mean'](values);
  };
  const byCell = new Map();
  for (const row of rows) {
    const key = JSON.stringify([String(row[xVariable.name]), String(row[groupVariable.name])]);
    if (byCell.has(key)) byCell.get(key).push(row); else byCell.set(key, [row]);
  }
  if (['ascending', 'descending'].includes(options.heatSort)) {
    // By the value of a whole column or row of the map.
    const sorted = (levels, variable) => {
      const worth = new Map(levels.map((level) => { const line = rows.filter((row) => String(row[variable.name]) === level); return [level, means ? stat(line) : line.length]; }));
      return [...levels].sort((a, b) => (options.heatSort === 'ascending' ? 1 : -1) * (worth.get(a) - worth.get(b)));
    };
    order = sorted(order, xVariable);
    groups = sorted(groups, groupVariable);
  }
  const cells = order.flatMap((x) => groups.flatMap((group) => {
    const cell = byCell.get(JSON.stringify([x, group])) ?? [];
    if (means && !cell.length) return [];
    return [{ x, group, n: cell.length, value: means ? stat(cell) : cell.length }];
  }));
  return { layers: { cells, order, groups }, xLabel: xVariable.label || xVariable.name, yLabel: groupVariable.label || groupVariable.name, valueLabel: means ? yVariable.label || yVariable.name : rt('count'), targetRows: rows, targetColumns: { x: asColumn(xVariable), group: asColumn(groupVariable) } };
}

const shown = (value) => plain(value).replace('-', '−');
const plain = (value) => (Number.isInteger(value) ? String(value) : Math.abs(value) >= 100 ? value.toFixed(0) : value.toFixed(2));

export function draw({ Plot, context, data, layers, o }) {
  const { cells, order, groups, diverging, limit } = layers;
  const values = cells.map((cell) => cell.value).filter(Number.isFinite);
  const [min, max] = limitsOf(values);
  const size = limit ?? Math.max(Math.abs(min), Math.abs(max), 1e-9);
  const { orderedLow = '#bae2ff', categorical = '#1d4ed8', background = '#ffffff' } = context.colors ?? {};
  // Red below zero, blue above, the background at zero; one hue from light to dark for the rest.
  const colour = diverging
    ? (value) => orderedMix(background, value < 0 ? '#b2182b' : '#2166ac', Math.min(1, Math.abs(value) / size))
    : (value) => orderedColor(orderedLow, categorical, max > min ? (value - min) / (max - min) : 0.5);
  const drawn = cells.filter((cell) => Number.isFinite(cell.value));
  const roomy = order.length <= 14 && o.heatText !== false;
  return {
    marks: [
      Plot.cell(drawn, { x: 'x', y: 'group', fill: (d) => colour(d.value), inset: 1, channels: { [data.valueLabel ?? 'value']: 'value' }, tip: { format: { fill: false } } }),
      ...(roomy ? [Plot.text(drawn, { x: 'x', y: 'group', text: (d) => d.text ?? shown(d.value), className: 'figure-value', fill: (d) => readable(colour(d.value)), fontSize: o.fontSize + 1 })] : []),
    ],
    xAxis: { domain: order, type: 'band', grid: false, padding: 0.02 },
    extra: { grid: false, marginLeft: Math.round(Math.max(58, 34 + namesWidth(groups.map(String), o.fontSize, 166))), color: { type: 'identity', legend: false } },
    yAxis: { domain: groups, type: 'band', nice: false, grid: false, padding: 0.02 },
  };
}

const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
function orderedMix(low, high, position) {
  if (!/^#[0-9a-f]{6}$/i.test(low)) low = '#ffffff';
  const [a, b] = [channels(low), channels(high)];
  return `#${a.map((value, i) => Math.round(value + (b[i] - value) * position).toString(16).padStart(2, '0')).join('')}`;
}
export function table({ layers, xLabel, yLabel, valueLabel }) {
  return { columns: [{ key: 'x', label: xLabel }, { key: 'group', label: yLabel }, { key: 'value', label: valueLabel ?? 'value' }], rows: layers.cells };
}
