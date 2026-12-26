// The pairs grid of the data overview (components/PairsGrid.vue, docs/UI_SPECIFICATION.ja.md §30): the chosen
// variables against each other, as R's GGally::ggpairs lays them out: figures below the diagonal, numbers above it,
// each variable's distribution on it. Every number and every figure's data come from rStats.js.
//
// pairsGrid(dataset, ids, rs, options) with rs = { tests, causal, plot, descriptive, distributions } (rStats.js entry
// points) and the settings of charts/pairs-options.js (correlation method, fits, box points, histogram curves).
import { orderedLevels } from './data-definitions.js';
import { defaultPairsOptions } from '../charts/pairs-options.js';
import { extentOf } from '../charts/raster-dots.js';

export const PAIRS_GRID_MAX = 6;
/** The parts of the engine the grid calculates with. */
export const PAIRS_AREAS = ['tests', 'causal', 'plot', 'descriptive', 'distributions'];

const isBlank = (value) => value === null || value === undefined || value === '' || (typeof value === 'number' && Number.isNaN(value));

/** As the overview cards: a continuous numeric column is numeric, any other (not an identifier) categorical. */
export function variableKind(variable) {
  return ['number', 'integer'].includes(variable.type) && variable.role === 'continuous' ? 'numeric' : 'categorical';
}

export function selectableForPairs(variable) {
  return variable.role !== 'id';
}

const attempt = (fn) => {
  try { return fn(); } catch (error) { return { error: error?.message || String(error) }; }
};

/** The rows with both values present (pairwise deletion), as [x, y]; numbers as numbers, categories as text. */
function pairs(rows, a, b) {
  const value = (variable, raw) => (variableKind(variable) === 'numeric' ? Number(raw) : String(raw));
  const out = [];
  for (const row of rows) {
    const x = row[a.name];
    const y = row[b.name];
    if (isBlank(x) || isBlank(y)) continue;
    const px = value(a, x);
    const py = value(b, y);
    if ((typeof px === 'number' && !Number.isFinite(px)) || (typeof py === 'number' && !Number.isFinite(py))) continue;
    out.push([px, py]);
  }
  return out;
}

function levelsOf(variable, values) {
  return orderedLevels(variable, values);
}

/** SMD between the groups: rStats.js tableOneSmd for two, the mean of the pairs for three or more (user's decision). */
function smdOf(rs, groups) {
  const values = [];
  for (let i = 0; i < groups.length; i += 1) {
    for (let j = i + 1; j < groups.length; j += 1) {
      const x = [...groups[i].values, ...groups[j].values];
      const g = [...groups[i].values.map(() => 0), ...groups[j].values.map(() => 1)];
      values.push(rs.causal.tableOneSmd(x, g));
    }
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function numericNumeric(rs, data, options) {
  const x = data.map((pair) => pair[0]);
  const y = data.map((pair) => pair[1]);
  const result = attempt(() => rs.tests.corTest(x, y, { method: options.method }));
  const figure = { kind: 'scatter', points: data.map(([px, py]) => ({ x: px, y: py })) };
  // The fit with its confidence band (rStats.js lm + predictionBandData) and the smoothing curve (lowess), as the
  // chart builder draws them.
  if (options.trend && data.length >= 3 && new Set(x).size >= 2) {
    const fitted = attempt(() => {
      const fit = rs.tests.lm(x, y);
      const [min, max] = extentOf(x);
      return { band: rs.plot.predictionBandData(fit, Array.from({ length: 60 }, (_, i) => min + ((max - min) * i) / 59)).layers.band };
    });
    if (fitted.band) figure.band = fitted.band;
  }
  if (options.smooth && data.length >= 3) {
    const curve = attempt(() => rs.descriptive.lowess(x, y, { f: options.smoothSpan }));
    if (curve.x) figure.smooth = curve.x.map((value, index) => ({ x: value, y: curve.y[index] }));
  }
  return {
    figure,
    stats: { kind: 'correlation', n: data.length, r: Array.isArray(result.estimate) ? result.estimate[0] : result.estimate, p: result.pValue, error: result.error, test: options.method },
  };
}

function categoricalCategorical(rs, data, a, b) {
  const xLevels = levelsOf(a, data.map((pair) => pair[0]));
  const yLevels = levelsOf(b, data.map((pair) => pair[1]));
  const [xPlace, yPlace] = [xLevels, yLevels].map((levels) => new Map(levels.map((level, index) => [level, index])));
  const counts = yLevels.map(() => xLevels.map(() => 0));
  for (const [x, y] of data) counts[yPlace.get(y)][xPlace.get(x)] += 1;
  const total = data.length;
  const result = xLevels.length >= 2 && yLevels.length >= 2
    ? attempt(() => rs.tests.chisqTest(counts, { correct: false }))
    : { error: 'fewer than two levels' };
  return {
    figure: { kind: 'heatmap', xLevels, yLevels, cells: yLevels.flatMap((y, i) => xLevels.map((x, j) => ({ x, y, n: counts[i][j], share: total ? counts[i][j] / total : 0 }))) },
    stats: { kind: 'chisq', n: data.length, p: result.pValue, error: result.error, test: 'chisq' },
  };
}

// numeric × categorical: `numericOnX` when the numeric variable is on the horizontal axis (boxes drawn across).
function numericCategorical(rs, data, numericOnX, categoryVariable, options) {
  const values = data.map((pair) => (numericOnX ? pair[0] : pair[1]));
  const labels = data.map((pair) => (numericOnX ? pair[1] : pair[0]));
  const levels = levelsOf(categoryVariable, labels);
  const byLevel = new Map(levels.map((level) => [level, []]));
  labels.forEach((label, index) => byLevel.get(label)?.push(values[index]));
  const groups = levels.map((level) => ({ level, values: byLevel.get(level) })).filter((group) => group.values.length);
  // Whiskers to 1.5 × IQR or to the extremes (boxplotData's coef 0).
  const box = attempt(() => rs.plot.boxplotData(Object.fromEntries(groups.map((group) => [group.level, group.values])), { coef: options.whisker === 'range' ? 0 : 1.5 }).layers);
  let p = NaN;
  let test = null;
  let error;
  if (groups.length < 2) error = 'fewer than two groups';
  else {
    test = groups.length === 2 ? 'welch-t' : 'welch-anova';
    const result = attempt(() => (groups.length === 2 ? rs.tests.tTest(groups[0].values, groups[1].values) : rs.tests.onewayTest(groups.map((group) => group.values))));
    p = result.pValue;
    error = result.error;
  }
  const smd = groups.length >= 2 ? attempt(() => smdOf(rs, groups)) : NaN;
  return {
    figure: {
      kind: 'box', horizontal: numericOnX, levels: groups.map((group) => group.level), boxes: box.boxes ?? [], outliers: box.outliers ?? [], error: box.error,
      ...(options.boxPoints === 'all' ? { points: groups.flatMap((group) => group.values.map((value) => ({ group: group.level, y: value }))) } : {}),
      ...(options.boxMean === 'mean' ? { means: groups.map((group) => ({ group: group.level, y: rs.descriptive.mean(group.values) })) } : {}),
    },
    stats: { kind: 'groups', n: data.length, groups: groups.length, smd: typeof smd === 'number' ? smd : NaN, p, error, test },
  };
}

/** What is written beside the name of a column. */
function summaryOf(rs, rows, values, numeric) {
  const n = values.length;
  const counts = { n, missing: rows.length - n };
  if (!n) return counts;
  if (numeric) {
    const { mean, sd, quantile } = rs.descriptive;
    const [min, q1, median, q3, max] = quantile(values, [0, 0.25, 0.5, 0.75, 1]);
    return { ...counts, mean: mean(values), sd: n > 1 ? sd(values) : NaN, min, q1, median, q3, max };
  }
  const times = new Map();
  for (const text of values) times.set(text, (times.get(text) ?? 0) + 1);
  const [mode, most] = [...times].reduce((best, item) => (item[1] > best[1] ? item : best));
  return { ...counts, categories: times.size, mode, share: most / n };
}

function diagonal(rs, rows, variable, options) {
  const raw = rows.map((row) => row[variable.name]).filter((value) => !isBlank(value));
  if (variableKind(variable) === 'numeric') {
    const values = raw.map(Number).filter(Number.isFinite);
    const bars = values.length >= 2 ? attempt(() => rs.plot.histPlotData(values, { breaks: options.breaks }).layers.bars) : [];
    const cell = { kind: 'histogram', n: values.length, bars: Array.isArray(bars) ? bars : [], ...(options.summary && { summary: attempt(() => summaryOf(rs, rows, values, true)) }) };
    // Curves on the counts' scale: n × the cell width (the chart builder's histogram does the same).
    if (cell.bars.length && values.length >= 2) {
      const lo = cell.bars[0].x0;
      const hi = cell.bars[cell.bars.length - 1].x1;
      const width = (hi - lo) / cell.bars.length;
      const scale = values.length * width;
      if (options.normalCurve) {
        const curve = attempt(() => {
          const mean = rs.descriptive.mean(values);
          const sd = rs.descriptive.sd(values);
          return { points: Array.from({ length: 61 }, (_, i) => { const x = lo + ((hi - lo) * i) / 60; return { x, y: rs.distributions.dnorm(x, { mean, sd }) * scale }; }) };
        });
        if (curve.points) cell.normal = curve.points;
      }
      if (options.densityCurve) {
        const curve = attempt(() => ({ points: rs.plot.densityPlotData(values).layers.curve.map((point) => ({ x: point.x, y: point.y * scale })) }));
        if (curve.points) cell.density = curve.points.filter((point) => point.x >= lo && point.x <= hi);
      }
    }
    return cell;
  }
  const texts = raw.map(String);
  const levels = levelsOf(variable, texts);
  const counts = new Map();
  for (const text of texts) counts.set(text, (counts.get(text) ?? 0) + 1);
  return { kind: 'bars', n: texts.length, ...(options.summary && { summary: summaryOf(rs, rows, texts, false) }), bars: levels.map((level) => ({ level, n: counts.get(level) ?? 0 })) };
}

const isNumeric = (variable) => variableKind(variable) === 'numeric';
/** The kind of the figure of two columns, or of the distribution of one. */
export function cellKind(a, b = null) {
  if (!b) return isNumeric(a) ? 'histogram' : 'bars';
  if (isNumeric(a) !== isNumeric(b)) return 'box';
  return isNumeric(a) ? 'scatter' : 'heatmap';
}
// The settings that change what is calculated; the others only change how it is drawn.
const CALCULATED = {
  scatter: ({ method, trend, smooth, smoothSpan }) => ({ method, trend, smooth, ...(smooth ? { smoothSpan } : {}) }),
  box: ({ whisker, boxPoints, boxMean }) => ({ whisker, boxPoints: boxPoints === 'all' ? 'all' : 'outliers', boxMean }),
  heatmap: () => ({}),
  histogram: ({ breaks, normalCurve, densityCurve, summary = false }) => ({ breaks, normalCurve, densityCurve, summary }),
  bars: ({ summary = false }) => ({ summary }),
};

/** What to calculate for one cell: { key, a, b, options }. a: the column across; b: the one up; without b, its distribution. */
export function cellJob(a, b, settings) {
  const options = CALCULATED[cellKind(a, b)](settings);
  const plain = (variable) => variable && { id: variable.id, name: variable.name, type: variable.type, role: variable.role, ...(variable.levels ? { levels: [...variable.levels] } : {}) };
  const job = { a: plain(a), b: plain(b) ?? null, options };
  return { key: JSON.stringify(job), ...job };
}

/** One cell: { figure, stats } of two columns, or the distribution of one. */
export function calculateCell(rs, rows, { a, b, options: settings }) {
  const options = { ...defaultPairsOptions(), ...settings };
  if (!b) return diagonal(rs, rows, a, options);
  const data = pairs(rows, a, b);
  if (isNumeric(a) && isNumeric(b)) return numericNumeric(rs, data, options);
  if (!isNumeric(a) && !isNumeric(b)) return categoricalCategorical(rs, data, a, b);
  return numericCategorical(rs, data, isNumeric(a), isNumeric(a) ? b : a, options);
}

/** The points of a scatter plot as two lists of numbers, which go from one thread to another without a copy. */
export function packPoints(cell) {
  if (cell.figure?.kind !== 'scatter') return cell;
  const { points } = cell.figure;
  const packed = { x: Float64Array.from(points, ({ x }) => x), y: Float64Array.from(points, ({ y }) => y), length: points.length };
  return { ...cell, figure: { ...cell.figure, points: packed } };
}

/** The columns of the grid, in the order chosen. */
export function gridVariables(dataset, ids) {
  return ids.map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean).slice(0, PAIRS_GRID_MAX);
}

/** The cells to calculate: every distribution, and every pair once. */
export function gridJobs(variables, options) {
  return variables.flatMap((b, i) => [cellJob(b, null, options), ...variables.slice(0, i).map((a) => cellJob(a, b, options))]);
}

/**
 * The grid: { variables, cells, kinds } with cells[i][j] for row i and column j. Below the diagonal (i > j) a figure with
 * the column's variable across and the row's up; above it (i < j) the numbers of the same pair; on it the distribution.
 * resultOf(key) gives the cell of a job; `waiting` is true for those not there yet.
 */
export function layGrid(variables, options, resultOf) {
  const cells = variables.map((rowVariable, i) => variables.map((columnVariable, j) => {
    const [a, b] = i === j ? [rowVariable, null] : [variables[Math.min(i, j)], variables[Math.max(i, j)]];
    const result = resultOf(cellJob(a, b, options).key);
    const kind = cellKind(a, b);
    const waiting = !result;
    if (i === j) return { kind, place: 'diagonal', variable: rowVariable, ...result, waiting };
    if (i > j) return { kind, place: 'figure', x: columnVariable, y: rowVariable, ...(result?.figure ?? result), waiting };
    return { kind, place: 'numbers', x: rowVariable, y: columnVariable, ...(result?.stats ?? result), waiting };
  }));
  // The figure kinds present, for the settings that apply (charts/pairs-options.js `context.kinds`).
  const kinds = [...new Set(cells.flat().filter((cell) => cell.place !== 'numbers').map((cell) => cell.kind))];
  return { variables, cells, kinds };
}

/** The whole grid at once. */
export function pairsGrid(dataset, ids, rs, settings = {}) {
  const options = { ...defaultPairsOptions(), ...settings };
  const variables = gridVariables(dataset, ids);
  const results = new Map(gridJobs(variables, options).map((job) => [job.key, calculateCell(rs, dataset.rows, job)]));
  return layGrid(variables, options, (key) => results.get(key));
}
