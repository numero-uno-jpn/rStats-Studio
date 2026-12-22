// The pairs grid of the data overview (components/PairsGrid.vue, docs/UI_SPECIFICATION.ja.md §30): the chosen
// variables against each other, as R's GGally::ggpairs lays them out: figures below the diagonal, numbers above it,
// each variable's distribution on it. Every number and every figure's data come from rStats.js.
//
// pairsGrid(dataset, ids, rs) with rs = { tests, causal, plot } (rStats.js entry points).
import { orderedLevels } from './data-definitions.js';

export const PAIRS_GRID_MAX = 6;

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

function numericNumeric(rs, data) {
  const x = data.map((pair) => pair[0]);
  const y = data.map((pair) => pair[1]);
  const result = attempt(() => rs.tests.corTest(x, y, { method: 'pearson' }));
  return {
    figure: { kind: 'scatter', points: data.map(([px, py]) => ({ x: px, y: py })) },
    stats: { kind: 'correlation', n: data.length, r: Array.isArray(result.estimate) ? result.estimate[0] : result.estimate, p: result.pValue, error: result.error, test: 'pearson' },
  };
}

function categoricalCategorical(rs, data, a, b) {
  const xLevels = levelsOf(a, data.map((pair) => pair[0]));
  const yLevels = levelsOf(b, data.map((pair) => pair[1]));
  const counts = yLevels.map((y) => xLevels.map((x) => data.filter((pair) => pair[0] === x && pair[1] === y).length));
  const result = xLevels.length >= 2 && yLevels.length >= 2
    ? attempt(() => rs.tests.chisqTest(counts, { correct: false }))
    : { error: 'fewer than two levels' };
  return {
    figure: { kind: 'heatmap', xLevels, yLevels, cells: yLevels.flatMap((y, i) => xLevels.map((x, j) => ({ x, y, n: counts[i][j] }))) },
    stats: { kind: 'chisq', n: data.length, p: result.pValue, error: result.error, test: 'chisq' },
  };
}

// numeric × categorical: `numericOnX` when the numeric variable is on the horizontal axis (boxes drawn across).
function numericCategorical(rs, data, numericOnX, categoryVariable) {
  const values = data.map((pair) => (numericOnX ? pair[0] : pair[1]));
  const labels = data.map((pair) => (numericOnX ? pair[1] : pair[0]));
  const levels = levelsOf(categoryVariable, labels);
  const groups = levels.map((level) => ({ level, values: values.filter((_, index) => labels[index] === level) })).filter((group) => group.values.length);
  const box = attempt(() => rs.plot.boxplotData(Object.fromEntries(groups.map((group) => [group.level, group.values]))).layers);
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
    figure: { kind: 'box', horizontal: numericOnX, levels: groups.map((group) => group.level), boxes: box.boxes ?? [], outliers: box.outliers ?? [], error: box.error },
    stats: { kind: 'groups', n: data.length, groups: groups.length, smd: typeof smd === 'number' ? smd : NaN, p, error, test },
  };
}

function diagonal(rs, rows, variable) {
  const raw = rows.map((row) => row[variable.name]).filter((value) => !isBlank(value));
  if (variableKind(variable) === 'numeric') {
    const values = raw.map(Number).filter(Number.isFinite);
    const bars = values.length >= 2 ? attempt(() => rs.plot.histPlotData(values).layers.bars) : [];
    return { kind: 'histogram', n: values.length, bars: Array.isArray(bars) ? bars : [] };
  }
  const texts = raw.map(String);
  const levels = levelsOf(variable, texts);
  return { kind: 'bars', n: texts.length, bars: levels.map((level) => ({ level, n: texts.filter((text) => text === level).length })) };
}

/**
 * The grid: { variables, cells } with cells[i][j] for row i and column j. Below the diagonal (i > j) a figure with
 * the column's variable across and the row's up; above it (i < j) the numbers of the same pair; on it the distribution.
 */
export function pairsGrid(dataset, ids, rs) {
  const variables = ids.map((id) => dataset.variables.find((variable) => variable.id === id)).filter(Boolean).slice(0, PAIRS_GRID_MAX);
  const pairCache = new Map();
  const pairFor = (i, j) => {
    const key = Math.min(i, j) + ':' + Math.max(i, j);
    if (!pairCache.has(key)) {
      // The pair with the lower-triangle orientation: x the column (smaller index), y the row (larger index).
      const [col, row] = [Math.min(i, j), Math.max(i, j)];
      const a = variables[col];
      const b = variables[row];
      const data = pairs(dataset.rows, a, b);
      const kinds = [variableKind(a), variableKind(b)];
      let cell;
      if (kinds[0] === 'numeric' && kinds[1] === 'numeric') cell = numericNumeric(rs, data);
      else if (kinds[0] === 'categorical' && kinds[1] === 'categorical') cell = categoricalCategorical(rs, data, a, b);
      else cell = numericCategorical(rs, data, kinds[0] === 'numeric', kinds[0] === 'numeric' ? b : a);
      pairCache.set(key, cell);
    }
    return pairCache.get(key);
  };
  const cells = variables.map((rowVariable, i) => variables.map((columnVariable, j) => {
    if (i === j) return { place: 'diagonal', variable: rowVariable, ...diagonal(rs, dataset.rows, rowVariable) };
    const pair = pairFor(i, j);
    return i > j
      ? { place: 'figure', x: columnVariable, y: rowVariable, ...pair.figure }
      : { place: 'numbers', x: rowVariable, y: columnVariable, ...pair.stats };
  }));
  return { variables, cells };
}
