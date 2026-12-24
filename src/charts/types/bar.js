// Bars per category (and group): counts, or means or sums of a column.
import { loadRStats } from '../../services/rstats.js';
import { chartOptionMessages } from '../../i18n/app-copy.js';
import { readable } from '../theme-colors.js';
import { asColumn, hasMissing, levelOrder } from '../chart-values.js';

export async function data({ data, xVariable, yVariable, groupVariable, options, t, rt, resultLocale }) {
  let layers;
  let yLabel = yVariable?.label || yVariable?.name || '';
  let yScaleValues;
  let groupField;
  let targetRows;
  const targetColumns = {};
  let xLabel = xVariable?.label || xVariable?.name || '';
  if (!xVariable) throw new Error(t('chartNeedsX'));
  // One bar per category (and group): the count, or the mean or sum of the Y column with its SD or SE (rStats.js
  // mean / sum / sd); "100 %" shows each group's share of the category.
  const settings = options;
  const xName = xVariable.name;
  const withValue = settings.barValue !== 'count';
  if (withValue && !yVariable) throw new Error(t('noNumeric'));
  const groupName = groupVariable && groupVariable.id !== xVariable.id ? groupVariable.name : null;
  const present = (value) => value !== null && value !== undefined && value !== '';
  const rows = data.filter((row) => present(row[xName]) && (!groupName || present(row[groupName])) && (!withValue || (present(row[yVariable.name]) && Number.isFinite(Number(row[yVariable.name])))));
  const api = withValue ? await loadRStats() : null;
  const categories = [...new Set(rows.map((row) => String(row[xName])))];
  const groupValues = [...new Set(groupName ? rows.map((row) => String(row[groupName])) : [])];
  // Groups in the column's own order (as the legend), so the bars and the legend read the same way.
  const groups = groupName ? levelOrder(groupVariable, groupValues) : [null];
  let bars = [];
  for (const category of categories) {
    for (const group of groups) {
      const cell = rows.filter((row) => String(row[xName]) === category && (group === null || String(row[groupName]) === group));
      if (!cell.length) continue;
      const ys = withValue ? cell.map((row) => Number(row[yVariable.name])) : [];
      const value = settings.barValue === 'mean' ? api.core.mean(ys) : settings.barValue === 'sum' ? api.core.sum(ys) : cell.length;
      const sd = settings.barValue === 'mean' && settings.errorBar !== 'none' && ys.length > 1 ? api.core.sd(ys) : NaN;
      const se = sd / Math.sqrt(ys.length);
      const spread = settings.errorBar === 'ci' ? api.core.qt(1 - (1 - Number(settings.ciLevel)) / 2, ys.length - 1) * se : settings.errorBar === 'se' ? se : sd;
      bars.push({ x: category, group, y: value, n: cell.length, ...(Number.isFinite(spread) ? { lower: value - spread, upper: value + spread } : {}) });
    }
  }
  const percent = groupName && settings.barArrangement === 'percent';
  const stacked = groupName && settings.barArrangement !== 'dodge';
  const withSpread = (item, change) => (Number.isFinite(item.lower) ? { lower: change(item.lower), upper: change(item.upper) } : {});
  if (percent) {
    const totals = new Map(categories.map((category) => [category, bars.filter((item) => item.x === category).reduce((sum, item) => sum + item.y, 0)]));
    bars = bars.map((item) => {
      const share = (value) => (totals.get(item.x) ? (value / totals.get(item.x)) * 100 : 0);
      return { ...item, y: share(item.y), ...withSpread(item, share) };
    });
  }
  if (stacked) {
    // The error bar of a part stands at the end of that part (those below zero are stacked downwards).
    const reached = new Map();
    bars = bars.map((item) => {
      const key = JSON.stringify([item.x, item.y < 0]);
      const from = reached.get(key) ?? 0;
      reached.set(key, from + item.y);
      return { ...item, ...withSpread(item, (value) => from + value) };
    });
  }
  // Category order: by height (largest first) or the column's own order (an ordered column's levels, else natural).
  const order = settings.barSort === 'level'
    ? levelOrder(xVariable, categories)
    : [...categories].sort((a, b) => bars.filter((item) => item.x === b).reduce((s, item) => s + item.y, 0) - bars.filter((item) => item.x === a).reduce((s, item) => s + item.y, 0));
  layers = { bars, order, groups };
  const optionCopy = chartOptionMessages[resultLocale] || chartOptionMessages.en;
  const valueName = settings.barValue === 'count' ? rt('count') : optionCopy['barValue.' + settings.barValue] + ': ' + (yVariable.label || yVariable.name);
  yLabel = percent ? valueName + ' (%)' : valueName;
  // Stacked bars reach the sum of their parts (those below zero are stacked downwards).
  const reach = (category, side) => bars.filter((item) => item.x === category && item.y * side > 0).reduce((sum, item) => sum + item.y, 0);
  yScaleValues = [...(stacked ? categories.flatMap((category) => [reach(category, 1), reach(category, -1)]) : bars.map((item) => item.y)), ...bars.flatMap((item) => [item.lower, item.upper])].filter(Number.isFinite);
  groupField = groupName ?? undefined;
  targetRows = rows;
  targetColumns.x = asColumn(xVariable);
  if (groupName) targetColumns.group = asColumn(groupVariable);
  if (withValue && hasMissing(yVariable, data)) targetColumns.y = asColumn(yVariable);
  return { layers, yLabel, yScaleValues, groupField, targetRows, targetColumns, xLabel };
}

/** The number in the middle of each part of a stacked bar, where it has room. */
function stackedLabels({ Plot, horizontal, layers, percent, groupColour }) {
  const sums = new Map();
  for (const { x, y } of layers.bars) sums.set(x, (sums.get(x) ?? 0) + y);
  const tallest = Math.max(...sums.values());
  const text = (d) => (d.y / tallest < 0.06 ? '' : percent ? `${d.y.toFixed(0)}%` : Number.isInteger(d.y) ? String(d.y) : d.y.toPrecision(3));
  const style = { z: 'group', text, fill: (d) => readable(groupColour(d.group)) };
  return horizontal ? Plot.text(layers.bars, Plot.stackX({ y: 'x', x: 'y', ...style })) : Plot.text(layers.bars, Plot.stackY({ x: 'x', y: 'y', ...style }));
}

export function draw({ Plot, P, groupColour, horizontal, layers, o, strokeWidth, opacity, ink, colourField, xLabel }) {
  let marks = [];
  let xAxis = {};
  const extra = {};
  // Groups: side by side (a band of bars per category), stacked, or stacked to 100 %.
  const grouped = layers.groups?.length > 1 || (layers.groups?.[0] ?? null) !== null;
  const colour = colourField ? { fill: 'group' } : { fill: ink };
  const label = (d) => (Number.isInteger(d.y) ? String(d.y) : Number(d.y).toPrecision(3));
  const side = grouped && o.barArrangement === 'dodge';
  const position = side ? { fx: 'x', x: 'group' } : { x: 'x' };
  marks = [
    P.barY(layers.bars, { ...position, y: 'y', ...colour, fillOpacity: opacity, ...(o.barOutline ? { stroke: 'currentColor', strokeWidth: o.barOutline } : {}), ...(grouped && !side ? {} : { y1: 0, y2: 'y' }), tip: true }),
    ...(layers.bars.some((d) => Number.isFinite(d.lower)) ? [P.ruleX(layers.bars.filter((d) => Number.isFinite(d.lower)), { ...position, y1: 'lower', y2: 'upper', stroke: 'currentColor', strokeWidth })] : []),
    ...(o.barLabels && (!grouped || side) ? [P.text(layers.bars, { ...position, ...(o.barLabelPlace === 'middle' ? { y: (d) => d.y / 2, text: label, fill: (d) => readable(colourField && grouped ? groupColour(d.group) : ink) } : { y: (d) => (Number.isFinite(d.upper) ? Math.max(d.y, d.upper) : d.y), text: label, dy: -8, fill: 'currentColor' }) })] : []),
    ...(o.barLabels && grouped && !side ? [stackedLabels({ Plot, horizontal, layers, percent: o.barArrangement === 'percent', groupColour })] : []),
    P.ruleY([0]),
  ];
  if (side) {
    extra.fx = { domain: layers.order, label: xLabel };
    xAxis = { axis: null, domain: layers.groups };
    if (colourField) extra.color = { domain: layers.groups, legend: o.legend };
  } else {
    xAxis = { domain: layers.order, type: 'band' };
    if (colourField && grouped) extra.color = { domain: layers.groups, legend: o.legend };
  }
  return { marks, xAxis, extra };
}

export function table({ groupField, layers, xLabel, yLabel }, groupLabel) {
  return { columns: [{ key: 'x', label: xLabel }, ...(groupField ? [{ key: 'group', label: groupLabel }] : []), { key: 'y', label: yLabel }, { key: 'n', label: 'n' }], rows: layers.bars };
}
