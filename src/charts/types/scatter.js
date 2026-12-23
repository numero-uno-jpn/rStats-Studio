// Scatter plot with fits (rStats.js lm, mcreg, lowess), regions (charts/spread.js), size and colour columns.
import { loadRStats, loadRStatsArea, loadRStatsPlot } from '../../services/rstats.js';
import { chartKindText } from '../../i18n/chart-kinds.js';
import { namesOf, shownNumber } from '../chart-names.js';
import { regionOf, regionRings } from '../spread.js';
import { nameLabels } from '../svg-mark.js';
import { rawGroups, shaped } from '../chart-values.js';

/** The most points of a Passing–Bablok line: it compares every pair. */
const MOST_PAIRED = 2000;

export async function data({ data, xVariable, yVariable, groupVariable, sizeVariable, colorVariable, labelVariable, options, t, locale, resultLocale }) {
  let layers;
  let needsNumericX;
  let xScaleValues;
  let yScaleValues;
  let xField;
  let yField;
  let groupField;
  let sizeField;
  let colorValueField;
  let xLabel = xVariable?.label || xVariable?.name || '';
  let yLabel = yVariable?.label || yVariable?.name || '';
  if (!xVariable || !yVariable || xVariable.id === yVariable.id) throw new Error(t('chartNeedsTwoNumeric'));
  needsNumericX = true;
  xField = xVariable.name;
  yField = yVariable.name;
  groupField = groupVariable?.name;
  const valid = data.filter((row) => Number.isFinite(Number(row[xVariable.name])) && Number.isFinite(Number(row[yVariable.name])) && row[xVariable.name] !== null && row[yVariable.name] !== null);
  xScaleValues = valid.map((row) => Number(row[xVariable.name]));
  yScaleValues = valid.map((row) => Number(row[yVariable.name]));
  layers = { valid, ...(groupVariable ? { groups: rawGroups(groupVariable, valid) } : {}), ...(labelVariable ? { names: namesOf(valid, labelVariable) } : {}) };
  // Fits (rStats.js lm + predictionBandData) and smoothing curves (rStats.js lowess), for each group or for all.
  const settings = options;
  const byGroup = Boolean(groupVariable) && settings.fitByGroup;
  const fitGroups = byGroup
    ? [...new Set(valid.map((row) => row[groupVariable.name]).filter((value) => value !== null && value !== undefined && value !== ''))]
    : [null];
  const subsetOf = (group) => (byGroup ? valid.filter((row) => row[groupVariable.name] === group) : valid);
  if (settings.smooth && valid.length >= 3) {
    const api = await loadRStats();
    layers.smooth = fitGroups.flatMap((group) => {
      const subset = subsetOf(group);
      if (subset.length < 3) return [];
      const curve = api.core.lowess(subset.map((row) => Number(row[xVariable.name])), subset.map((row) => Number(row[yVariable.name])), { f: settings.smoothSpan });
      return curve.x.map((x, index) => ({ x, y: curve.y[index], ...(byGroup ? { group } : {}) }));
    });
  }
  if (settings.ellipseLevel !== 'none') {
    const { core } = await loadRStats();
    layers.regions = fitGroups.flatMap((group) => {
      const subset = subsetOf(group);
      return regionRings(regionOf(core, [xField, yField].map((name) => subset.map((row) => Number(row[name]))), Number(settings.ellipseLevel)))
        .flat().map(([x, y]) => ({ x, y, ...(byGroup ? { group } : {}) }));
    });
    xScaleValues.push(...layers.regions.map(({ x }) => x));
    yScaleValues.push(...layers.regions.map(({ y }) => y));
  }
  let summary;
  sizeField = sizeVariable?.name;
  colorValueField = colorVariable?.name;
  if (settings.trend && valid.length >= 3) {
    const rStatsTestModule = await loadRStatsArea('tests');
    const rStatsPlotModule = await loadRStatsPlot();
    const groups = fitGroups;
    const bands = [];
    layers.equations = [];
    const errorsInBoth = settings.trendMethod !== 'ols';
    if (settings.trendMethod === 'passing') {
      const say = chartKindText(locale ?? resultLocale);
      if (valid.some((row) => Number(row[xField]) < 0 || Number(row[yField]) < 0)) throw new Error(say('text.passingNegative'));
      if (groups.some((group) => subsetOf(group).length > MOST_PAIRED)) throw new Error(say('text.passingMost', { n: MOST_PAIRED }));
    }
    const intervals = [];
    for (const group of groups) {
      const subset = subsetOf(group);
      const xs = subset.map((row) => Number(row[xVariable.name]));
      const ys = subset.map((row) => Number(row[yVariable.name]));
      if (subset.length < 3 || new Set(xs).size < 2) continue;
      if (errorsInBoth) {
        if (new Set(ys).size < 2) continue;
        const { slope, intercept } = rStatsTestModule.mcreg(xs, ys, {
          methodReg: settings.trendMethod === 'passing' ? 'PaBa' : 'Deming', methodCi: 'analytical', ...(settings.trendMethod === 'deming' ? { errorRatio: settings.demingRatio > 0 ? settings.demingRatio : 1 } : {}),
        });
        layers.equations.push({ group: byGroup ? String(group) : '', intercept: intercept.estimate, slope: slope.estimate });
        intervals.push(chartKindText(resultLocale)('text.lineIntervals', {
          group: byGroup ? `${group}: ` : '', ...Object.fromEntries([['slope', slope], ['intercept', intercept]].flatMap(([key, { estimate, confInt }]) => [[key, shownNumber(estimate)], [`${key}Low`, shownNumber(confInt[0])], [`${key}High`, shownNumber(confInt[1])]])),
        }));
        const ends = [Math.min(...xs), Math.max(...xs)];
        bands.push(...ends.map((x) => ({ x, fit: intercept.estimate + slope.estimate * x, ...(byGroup ? { group } : {}) })));
        continue;
      }
      const fit = rStatsTestModule.lm(xs, ys);
      layers.equations.push({ group: byGroup ? String(group) : '', intercept: fit.coefficients[0], slope: fit.coefficients[1], r2: fit.rSquared });
      const min = Math.min(...xs);
      const max = Math.max(...xs);
      const grid = Array.from({ length: 80 }, (_, i) => min + (max - min) * i / 79);
      const band = rStatsPlotModule.predictionBandData(fit, grid).layers.band;
      bands.push(...band.map((point) => ({ ...point, ...(byGroup ? { group } : {}) })));
    }
    if (bands.length) layers.bands = bands;
    if (intervals.length) summary = intervals.join(' ');
  }
  if (settings.marginal && settings.xScale === 'linear' && settings.yScale === 'linear' && valid.length > 1) {
    const { histPlotData } = await loadRStatsPlot();
    const cells = (values) => histPlotData(values).layers.bars.map(({ x0, x1, count }) => ({ from: x0, to: x1, n: count }));
    // Of the points alone: the scale values also hold the edge of the regions.
    layers.marginal = { x: cells(valid.map((row) => Number(row[xField]))), y: cells(valid.map((row) => Number(row[yField]))) };
  }
  return { layers, needsNumericX, xScaleValues, yScaleValues, xField, yField, groupField, sizeField, colorValueField, xLabel, yLabel, summary };
}

/** y = a + bx (R² = …), after the group's name; R² only where the line explains y (least squares). */
export const equationText = ({ group, intercept, slope, r2 }) => `${group ? `${group}: ` : ''}y = ${shownNumber(intercept)} ${slope < 0 ? '−' : '+'} ${shownNumber(Math.abs(slope))}x${r2 === undefined ? '' : ` (R² = ${r2.toFixed(3)})`}`;

export function draw({ Plot, within, context, data, layers, o, r, strokeWidth, opacity, ink, colourField, groupField }) {
  let marks = [];
  const extra = {};
  const equations = o.trendEquation ? (layers.equations ?? []).map(equationText) : [];
  // A numeric column can set the points' size (area) and colour (from the theme's light to its categorical colour);
  // the colour column takes over from the groups' colours.
  const valueColour = data.colorValueField;
  const fill = valueColour ? { fill: valueColour } : colourField ? { fill: colourField } : { fill: ink };
  const shapeColumn = o.shapeByGroup && groupField ? groupField : null;
  const points = Plot.dot(layers.valid, shaped({ x: data.xField, y: data.yField, tip: true, r: data.sizeField || r, fillOpacity: opacity * (o.bubble ? (o.bubbleOutline ? 0 : 0.5) : 1), ...fill, ...(o.bubble ? { stroke: fill.fill, strokeWidth: 1.2 } : {}) }, o.pointShape, shapeColumn));
  const byGroup = (rows) => rows?.some((row) => 'group' in row);
  const groupStyle = (rows, channel) => (byGroup(rows) ? { z: 'group', ...(colourField && !valueColour ? { [channel]: 'group' } : { [channel]: ink }) } : { [channel]: ink });
  const banded = layers.bands?.length && 'confLower' in layers.bands[0];
  marks = [
    ...(layers.regions?.length ? [Plot.line(layers.regions, { x: 'x', y: 'y', strokeWidth: Math.max(1.2, strokeWidth * 0.8), fillOpacity: 0.07, curve: 'linear-closed', ...groupStyle(layers.regions, 'stroke'), ...groupStyle(layers.regions, 'fill') })] : []),
    ...(banded && o.band ? [Plot.areaY(layers.bands, { x: 'x', y1: 'confLower', y2: 'confUpper', ...groupStyle(layers.bands, 'fill'), fillOpacity: 0.14 * opacity })] : []),
    ...(banded && o.predictionBand ? ['predLower', 'predUpper'].map((limit) => Plot.line(layers.bands, { x: 'x', y: limit, strokeWidth: 1, strokeDasharray: '3,3', ...groupStyle(layers.bands, 'stroke') })) : []),
    ...(layers.bands?.length ? [Plot.line(layers.bands, { x: 'x', y: 'fit', strokeWidth, ...groupStyle(layers.bands, 'stroke') })] : []),
    ...(layers.smooth?.length ? [Plot.line(layers.smooth, { x: 'x', y: 'y', strokeWidth, strokeDasharray: '6,3', ...groupStyle(layers.smooth, 'stroke') })] : []),
    points,
    ...(layers.names || equations.length ? [nameLabels((layers.names ?? []).map((name, i) => ({ x: Number(layers.valid[i][data.xField]), y: Number(layers.valid[i][data.yField]), name, r: data.sizeField ? 6 : r })).filter((point) => within.x(point.x) && within.y(point.y)), { fontSize: o.fontSize, background: context.colors?.background, lines: equations })] : []),
  ];
  // The distributions of both columns, beyond the largest values: the axes are numbered only where the points are.
  let xAxis = {};
  let yAxis = {};
  if (layers.marginal && o.marginal && o.xScale === 'linear' && o.yScale === 'linear' && ![o.xMin, o.xMax, o.yMin, o.yMax].some(Number.isFinite)) {
    const side = (cells) => {
      const [min, max] = [cells[0].from, cells.at(-1).to];
      const span = max - min || 1;
      const highest = Math.max(...cells.map(({ n }) => n), 1);
      const base = max + span * 0.05;
      return { domain: [min - span * 0.02, base + span * 0.17], base, bars: cells.map((cell) => ({ ...cell, end: base + (span * 0.17 * cell.n) / highest })), ticks: cells.map(({ from }) => from).concat(max).filter((_, index, all) => index % Math.ceil(all.length / 9) === 0) };
    };
    const [across, up] = [side(layers.marginal.x), side(layers.marginal.y)];
    const style = { fill: ink, fillOpacity: 0.35 * opacity, inset: 0.5 };
    marks.push(
      Plot.rect(across.bars, { x1: 'from', x2: 'to', y1: up.base, y2: (d) => up.base + ((d.end - across.base) / (across.domain[1] - across.base)) * (up.domain[1] - up.base), ...style }),
      Plot.rect(up.bars, { y1: 'from', y2: 'to', x1: across.base, x2: (d) => across.base + ((d.end - up.base) / (up.domain[1] - up.base)) * (across.domain[1] - across.base), ...style }),
    );
    xAxis = { domain: across.domain, ticks: across.ticks, nice: false };
    yAxis = { domain: up.domain, ticks: up.ticks, nice: false };
  }
  if (data.sizeField) extra.r = { range: [2, r * 3] };
  if (colourField && !valueColour && layers.groups) extra.color = { domain: layers.groups, legend: o.legend };
  if (shapeColumn) extra.symbol = { legend: o.legend, ...(layers.groups ? { domain: layers.groups } : {}) };
  if (valueColour) extra.color = { type: 'linear', range: [context.colors?.orderedLow || '#bae2ff', context.colors?.categorical || '#1d4ed8'], legend: o.legend, label: data.colorLabel };
  return { marks, extra, xAxis, yAxis };
}

export function table({ layers, xField, yField, xLabel, yLabel }) {
  return { columns: [{ key: xField, label: xLabel }, { key: yField, label: yLabel }], rows: layers.valid };
}
