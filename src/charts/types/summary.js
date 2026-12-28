// Means or medians with an interval per category (and group), as points, lines or bars.
import { loadRStats } from '../../services/rstats.js';
import { chartOptionMessages } from '../../i18n/app-copy.js';
import { jitterOffsets } from '../chart-layout.js';
import { asColumn, hasMissing, groupLevels, shaped } from '../chart-values.js';
import { DENSE_FROM, denseDots } from '../dense-dots.js';

export async function data({ data, xVariable, yVariable, groupVariable, options, t, resultLocale, quietPoints }) {
  let layers;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  let yScaleValues;
  let groupField;
  let targetRows;
  const targetColumns = {};
  // A centre (mean or median) and an interval for each category (and group), all from rStats.js: mean, median,
  // sd, quantile, and the t quantile for the confidence interval (n − 1 degrees of freedom).
  if (!xVariable || !yVariable) throw new Error(t('chartNeedsX'));
  const settings = options;
  const xName = xVariable.name;
  const yName = yVariable.name;
  const groupName = groupVariable && groupVariable.id !== xVariable.id ? groupVariable.name : null;
  const present = (value) => value !== null && value !== undefined && value !== '';
  const rows = data.filter((row) => present(row[xName]) && Number.isFinite(Number(row[yName])) && present(row[yName]) && (!groupName || present(row[groupName])));
  if (!rows.length) throw new Error(t('noNumeric'));
  const api = await loadRStats();
  const categories = groupLevels(xVariable, rows);
  const groups = groupName ? groupLevels(groupVariable, rows) : [null];
  const level = Number(settings.ciLevel);
  const points = [];
  const cells = [];
  for (const category of categories) {
    for (const group of groups) {
      const cell = rows.filter((row) => String(row[xName]) === category && (group === null || String(row[groupName]) === group));
      if (!cell.length) continue;
      const ys = cell.map((row) => Number(row[yName]));
      const centre = settings.summaryStat === 'median' ? api.core.median(ys) : api.core.mean(ys);
      let lower;
      let upper;
      if (settings.summaryInterval === 'iqr') {
        const [q1, q3] = api.core.quantile(ys, [0.25, 0.75]);
        [lower, upper] = [q1, q3];
      } else if (settings.summaryInterval !== 'none' && ys.length > 1) {
        const sd = api.core.sd(ys);
        const se = sd / Math.sqrt(ys.length);
        const half = settings.summaryInterval === 'sd' ? sd : settings.summaryInterval === 'se' ? se : api.core.qt(1 - (1 - level) / 2, ys.length - 1) * se;
        [lower, upper] = [centre - half, centre + half];
      }
      cells.push({ x: category, group, y: centre, n: ys.length, ...(Number.isFinite(lower) && Number.isFinite(upper) ? { lower, upper } : {}) });
      if (settings.summaryPoints) {
        const offsets = jitterOffsets(ys.length, 0.12);
        ys.forEach((y, index) => points.push({ x: category, group, y, offset: offsets[index] }));
      }
    }
  }
  // The values of the same subject, to be joined by a line.
  const subjects = settings.subjectBy
    ? rows.map((row) => ({ x: String(row[xName]), group: groupName ? String(row[groupName]) : null, y: Number(row[yName]), subject: String(row[settings.subjectBy]) }))
      .sort((a, b) => categories.indexOf(a.x) - categories.indexOf(b.x))
    : null;
  layers = { cells, points, categories, groups, ...(quietPoints ? { quietPoints } : {}), ...(subjects ? { subjects } : {}) };
  const optionCopy = chartOptionMessages[resultLocale] || chartOptionMessages.en;
  const intervalName = settings.summaryInterval === 'ci' ? Math.round(level * 100) + '% ' + optionCopy['summaryInterval.ci'] : optionCopy['summaryInterval.' + settings.summaryInterval];
  yLabel = optionCopy['summaryStat.' + settings.summaryStat] + ': ' + (yVariable.label || yVariable.name) + (settings.summaryInterval === 'none' ? '' : ' (' + intervalName + ')');
  xLabel = xVariable.label || xVariable.name;
  yScaleValues = cells.flatMap((cell) => [cell.y, cell.lower, cell.upper]).concat(points.map((point) => point.y), subjects?.map((point) => point.y) ?? []).filter(Number.isFinite);
  groupField = groupName ?? undefined;
  targetRows = rows;
  targetColumns.x = asColumn(xVariable);
  if (groupName) targetColumns.group = asColumn(groupVariable);
  if (hasMissing(yVariable, data)) targetColumns.y = asColumn(yVariable);
  return { layers, xLabel, yLabel, yScaleValues, groupField, targetRows, targetColumns };
}

export function draw({ P, within, context, data: { dense } = {}, layers, o, r, strokeWidth, opacity, ink, colourField, horizontal }) {
  let marks = [];
  let xAxis = {};
  const extra = {};
  // Categories at 0, 1, 2, …; groups side by side around them (the dodge); a line joins a group's centres.
  const categories = layers.categories;
  const groups = layers.groups ?? [null];
  const k = groups.length;
  const step = k > 1 ? o.dodge : 0;
  const at = (d) => categories.indexOf(d.x) + (k > 1 ? (groups.indexOf(d.group) - (k - 1) / 2) * step : 0);
  const colour = colourField ? { fill: 'group' } : { fill: ink };
  const line = colourField ? { stroke: 'group' } : { stroke: ink };
  const half = Math.max(0.06, Math.min(0.3, (k > 1 ? step : 0.5) * 0.4));
  const withInterval = layers.cells.filter((d) => Number.isFinite(d.lower));
  marks = [
    ...(layers.subjects ? [
      P.line(layers.subjects, { x: at, y: 'y', z: 'subject', stroke: colourField ? 'group' : 'currentColor', strokeWidth: 1, strokeOpacity: layers.subjects.length > 400 ? 0.12 : 0.3 }),
      P.dot(layers.subjects, { x: at, y: 'y', r: 2, ...(colourField ? { fill: 'group' } : { fill: 'currentColor' }), fillOpacity: 0.4 }),
      P.line(layers.cells, { x: at, y: 'y', z: 'group', ...line, strokeWidth: strokeWidth + 1 }),
    ] : []),
    ...(o.summaryElement === 'bar' ? [P.rectY(layers.cells, { x1: (d) => at(d) - half, x2: (d) => at(d) + half, y1: 0, y2: 'y', ...colour, fillOpacity: 0.85 * opacity, tip: true }), P.ruleY([0])] : []),
    ...(o.summaryPoints && layers.points?.length ? [P.dot(layers.points, shaped({ x: (d) => at(d) + d.offset * (k > 1 ? step / 0.4 : 1), y: 'y', r: Math.max(1.5, r - 1), ...(layers.quietPoints ? { fill: 'currentColor' } : colour), fillOpacity: (layers.quietPoints ? 0.22 : 0.35) * opacity, ...(dense && layers.points.length > DENSE_FROM ? { render: denseDots({ text: context.colors?.text, saving: context.saving }) } : {}) }, o.pointShape))] : []),
    ...(o.summaryElement === 'line' ? [P.line(layers.cells, { x: at, y: 'y', z: 'group', ...line, strokeWidth, strokeOpacity: opacity })] : []),
    ...(withInterval.length ? [
      P.ruleX(withInterval, { x: at, y1: 'lower', y2: 'upper', ...(o.summaryElement === 'bar' ? { stroke: 'currentColor' } : line), strokeWidth }),
      P.ruleY(withInterval.filter((d) => within.y(d.lower)), { y: 'lower', x1: (d) => at(d) - 0.05, x2: (d) => at(d) + 0.05, ...(o.summaryElement === 'bar' ? { stroke: 'currentColor' } : line), strokeWidth }),
      P.ruleY(withInterval.filter((d) => within.y(d.upper)), { y: 'upper', x1: (d) => at(d) - 0.05, x2: (d) => at(d) + 0.05, ...(o.summaryElement === 'bar' ? { stroke: 'currentColor' } : line), strokeWidth }),
    ] : []),
    ...(o.summaryElement === 'bar' ? [] : [P.dot(layers.cells, shaped({ x: at, y: 'y', r: r + (layers.quietPoints ? 2 : 1), ...colour, fillOpacity: opacity, tip: true }, o.pointShape))]),
  ];
  xAxis = { domain: [-0.6, categories.length - 0.4], ticks: categories.map((_, index) => index), tickFormat: (index) => categories[index] ?? '', ...(horizontal ? { reverse: true, labelArrow: 'none' } : {}) };
  if (colourField && groups[0] !== null) extra.color = { domain: groups, legend: o.legend };
  return { marks, xAxis, extra };
}

export function table({ groupField, layers, xLabel, yLabel }, groupLabel) {
  return { columns: [{ key: 'x', label: xLabel }, ...(groupField ? [{ key: 'group', label: groupLabel }] : []), { key: 'y', label: yLabel }, { key: 'lower', label: '−' }, { key: 'upper', label: '+' }, { key: 'n', label: 'n' }], rows: layers.cells };
}
