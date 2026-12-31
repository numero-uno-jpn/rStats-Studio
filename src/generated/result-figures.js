// The figures the generated analyses make from their result: power curves, distributions, ROC curves, fitted curves,
// forecasts, intervals, trees, … One family of functions shares one figure; figures.js adds those that compare groups.
import { loadRStatsPlot } from '../services/rstats.js';
import { isNumber, levelGiven, lineNote, madeColumn, nameOf, pointSizeFor } from '../analyses/figures-shared.js';
import { percent } from '../analyses/table-shared.js';
import { estimateText } from '../analyses/contingency/figures.js';
import { predictiveFigure } from '../analyses/predictive-values.js';
import { shownNumber } from '../charts/chart-names.js';
import { correlationName } from '../charts/types/correlogram.js';
import { levelOf } from './level.js';
import { formulaColumnIds, formulaNames } from './form-state.js';

const steps = (from, to, count = 160) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
const range = (values) => values.reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Infinity, -Infinity]);
const curve = (more) => ({ needsNumericX: true, ...more });
/** Lines with a name each: coloured, with a legend. */
const named = (groups) => (groups.length > 1 ? { groupField: 'name', groupLabel: '' } : {});

/** The options typed in the form: { 'options.sd': 1 } → { sd: 1 }. */
function typedOptions(state) {
  const found = { ...(state.values?.options && typeof state.values.options === 'object' ? state.values.options : {}) };
  for (const [path, value] of Object.entries(state.values ?? {})) {
    if (path.startsWith('options.') && value !== null && value !== undefined && value !== '') found[path.slice(8)] = value;
  }
  return found;
}

// ---- Power and sample size: the power at other sample sizes, everything else as in the result.
const SIZE_KEYS = { pwrF2Test: ['v'], pwrChisqTest: ['N'], pwrT2nTest: ['n1', 'n2'], pwr2p2nTest: ['n1', 'n2'] };
const POWER = ['powerTTest', 'powerPropTest', 'powerAnovaTest', 'pwrTTest', 'pwrT2nTest', 'pwrNormTest', 'pwrAnovaTest', 'pwrF2Test', 'pwr2pTest', 'pwr2p2nTest', 'pwrPTest', 'pwrChisqTest', 'pwrRTest'];
function powerFigure({ T, fn, state, value }) {
  const keys = SIZE_KEYS[fn] ?? ['n'];
  const sizes = keys.map((key) => value[key]);
  if (!sizes.every((size) => Number.isFinite(size) && size > 0) || !Number.isFinite(value.power)) return [];
  const { power: _power, ...typed } = typedOptions(state);
  const kept = Object.fromEntries(Object.entries(value).filter(([key, item]) => !['power', 'note', 'method', 'warnings', 'dataUsage'].includes(key) && item !== null));
  const xLabel = T(keys.length > 1 ? 'sizeFirst' : fn === 'pwrF2Test' ? 'sizeDf' : /each/.test(value.note ?? '') ? 'sizeEach' : 'size');
  return powerCurve({ T, xLabel, size: sizes[0], power: value.power, powerAt: ({ core }, size) => core[fn]({ ...typed, ...kept, ...Object.fromEntries(keys.map((key, i) => [key, (size * sizes[i]) / sizes[0]])) }).power });
}

/** The curve through the result. powerAt(api, size) gives the power of a size; sizeAt(api, power) is for functions that only give the size. */
function powerCurve({ T, xLabel, size, power, powerAt, sizeAt, whole = false }) {
  if (!Number.isFinite(size) || size <= 0 || !(power > 0 && power <= 1)) return [];
  return [{
    id: 'powerCurve', label: T('powerCurve'), kind: 'curve', note: T('powerNote'),
    options: { yMin: 0, yMax: 100, refX: size, refXLabel: shownNumber(size), refY: 100 * power, refYLabel: `${shownNumber(100 * power)}%` },
    payload: (api) => {
      const at = (x) => { try { return 100 * powerAt(api, whole ? Math.round(x) : x); } catch { return NaN; } };
      let lines;
      if (sizeAt) {
        const of = (y) => { try { return sizeAt(api, y); } catch { return NaN; } }; // a power below the level
        lines = [...new Set([...steps(0.02, 0.98, 96), power])].sort((a, b) => a - b).map((y) => ({ x: of(y), y: 100 * y }));
      }
      else {
        let to = 2 * size;
        while (at(to) < 97 && to < 8 * size) to *= 1.4;
        const sizes = steps(Math.min(2, size), to, 80);
        lines = (whole ? [...new Set([...sizes.map(Math.round), size])].sort((a, b) => a - b) : sizes).map((x) => ({ x, y: at(x) }));
      }
      return curve({ xLabel, yLabel: T('power'), layers: { lines: lines.filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y)) } });
    },
  }];
}

// Functions with their arguments in a row: `size` from the arguments (those that give the power) or from the result (those
// that give the size), and the power of another size. `v`: the arguments by name, `o`: the options.
const valueOf = (value) => (typeof value === 'number' ? value : value?.power);
const SURVIVAL = {
  CT: { sizes: ['nE'], label: 'sizeFirst', size: (value) => value.nE, power: (tests, n, v, o) => tests.powerCT(n, n / v.ratio, v.pE, v.pC, v.RR, o) },
  Epi: { sizes: ['n'], size: (value) => value, power: (tests, n, v, o) => tests.powerEpi(n, v.theta, v.p, v.psi, v.rho2, o) },
  Stratify: { sizes: ['n'], size: (value) => value, power: (tests, n, v, o) => tests.powerStratify(n, v.timeUnit, v.gVec, v.PVec, v.HR, v.lambda0Vec, o) },
  EpiInt: { sizes: ['n'], size: (value) => value.n, power: (tests, n, v, o) => tests.powerEpiInt(n, v.theta, v.psi, v.covariates, o) },
  Paired2x2: { sizes: ['npairs'], label: 'sizePairs', whole: true, size: (value) => value.npairs, power: (tests, n, v, o) => tests.powerPaired2x2(v.pb, v.pc, n, o) },
};
const argumentsOf = (state) => Object.fromEntries(Object.entries(state.values ?? {}).filter(([path]) => !path.includes('.')));
function argumentPowerFigure({ T, fn, state, value }) {
  const { sizes: [sizeName], label = 'size', whole, size, power } = SURVIVAL[fn.replace(/^(?:power|ssize)/, '')];
  const [v, o] = [argumentsOf(state), typedOptions(state)];
  const gives = fn.startsWith('power');
  v.ratio = gives ? v.nE / v.nC : v.k;
  // nmax is where the search for a size ends.
  const { power: _power, nmax: _nmax, ...options } = o;
  return powerCurve({ T, whole, xLabel: T(label), size: gives ? v[sizeName] : size(value), power: gives ? valueOf(value) : value.power ?? v.power, powerAt: ({ tests }, n) => valueOf(power(tests, n, v, options)) });
}

// Sample sizes with the power given as beta: their curve is the size of each power. `possible`: with the true difference
// beyond the limit no size reaches the power, although a number is given.
const BY_BETA = {
  mcnemarSampleSize: { label: () => 'sizePairs', order: ['psai', 'paid'], possible: () => true },
  coxEquivalence: { label: () => 'size', order: ['loghr', 'p1', 'd', 'delta'], possible: (v) => Math.abs(v.loghr) < v.delta },
  twoSampleMeanEquivalence: { label: (v) => (v.k === 1 ? 'sizeEach' : 'sizeFirst'), order: ['sigma', 'k', 'delta', 'margin'], possible: (v) => Math.abs(v.margin) < v.delta },
  twoSampleProportionEquivalence: { label: (v) => (v.k === 1 ? 'sizeEach' : 'sizeFirst'), order: ['p1', 'p2', 'k', 'delta', 'margin'], possible: (v) => Math.abs(v.delta) < v.margin },
  twoSampleSurvivalEquivalence: { label: (v) => (v.k === 1 ? 'sizeEach' : 'sizeSecond'), order: ['lam1', 'lam2', 'k', 'ttotal', 'taccrual', 'gamma', 'margin'], possible: (v) => Math.abs(v.lam1 - v.lam2) < v.margin },
};
function betaPowerFigure({ T, fn, state, value }) {
  const { label, order, possible } = BY_BETA[fn];
  const v = argumentsOf(state);
  if (!possible(v)) return [];
  return powerCurve({ T, xLabel: T(label(v)), size: value, power: 1 - v.beta, sizeAt: ({ tests }, power) => tests[fn](v.alpha, 1 - power, ...order.map((name) => v[name])) });
}

// ---- Distributions: the density (or the probabilities), with what was asked for.
const FAMILIES = {
  norm: [], t: ['df'], chisq: ['df'], f: ['df1', 'df2'], exp: [], gamma: ['shape'], beta: ['shape1', 'shape2'], lnorm: [], weibull: ['shape'], unif: [], logis: [], cauchy: [], laplace: [],
  triang: [], pareto: [], kumar: ['a', 'b'], invgamma: ['alpha'], arcsine: [],
  binom: ['size', 'prob'], pois: ['lambda'], geom: ['prob'], nbinom: ['size'], hyper: ['m', 'n', 'k'], signrank: ['n'], wilcox: ['m', 'n'],
};
const DISCRETE = ['binom', 'pois', 'geom', 'nbinom', 'hyper', 'signrank', 'wilcox'];
const one = (value) => (Array.isArray(value) && value.length === 1 ? value[0] : value);
function distributionFigure({ T, fn, state, value }) {
  const [letter, family] = [fn[0], fn.slice(1)];
  const { log: _log, logP, lowerTail = true, ...options } = typedOptions(state);
  const given = FAMILIES[family].map((name) => one(state.values?.[name]));
  if ([...given, ...Object.values(options).map(one)].some((item) => Array.isArray(item)) || given.some((item) => !Number.isFinite(item))) return [];
  const parameters = Object.fromEntries(Object.entries(options).map(([key, item]) => [key, one(item)]));
  const asked = [letter === 'q' ? value : state.values?.[letter === 'd' ? 'x' : 'q']].flat().filter((item) => Number.isFinite(item));
  if (!asked.length) return [];
  const single = asked.length === 1 && letter !== 'd' ? asked[0] : null;
  const probability = single === null ? null : one(letter === 'p' ? value : state.values?.p);
  const discrete = DISCRETE.includes(family);
  return [{
    id: 'distribution', label: T('distribution'), kind: 'curve',
    options: single === null ? { pointSize: 4 } : { refX: single, refXLabel: shownNumber(single) },
    ...(Number.isFinite(probability) ? { note: `P(X ${lowerTail ? '≤' : '>'} ${shownNumber(single)}) = ${shownNumber(logP ? Math.exp(probability) : probability)}` } : {}),
    payload: ({ core }) => {
      const density = (x) => core[`d${family}`](x, ...given, parameters);
      const [low, high] = core[`q${family}`]([0.001, 0.999], ...given, parameters);
      const inside = (x) => single === null || (lowerTail ? x <= single : x > single);
      const labels = { xLabel: 'x', yLabel: T(discrete ? 'probabilityOf' : 'density') };
      if (discrete) {
        const [from, to] = range([low, high, ...asked.filter((x) => x >= low - (high - low) && x <= high + (high - low))]);
        const every = Math.max(1, Math.ceil((to - from + 1) / 400));
        const xs = Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => from + i * every);
        return curve({ ...labels, layers: { bars: density(xs).map((y, i) => ({ x: xs[i], y, inside: inside(xs[i]) })) } });
      }
      const [from, to] = range([low, high, ...asked.filter((x) => x >= low - (high - low) && x <= high + (high - low))]);
      const xs = [...new Set([...steps(from, to, 300), ...asked.filter((x) => x >= from && x <= to)])].sort((a, b) => a - b);
      const all = density(xs).map((y, i) => ({ x: xs[i], y }));
      // Some densities rise without end at a bound (χ² with 1 degree of freedom): the curve is cut there.
      const middle = Math.max(...all.slice(Math.floor(all.length / 4), Math.ceil((3 * all.length) / 4)).map(({ y }) => y));
      const top = Math.max(...density(core[`q${family}`]([0.1, 0.25, 0.5, 0.75, 0.9], ...given, parameters)), middle) * 4;
      const lines = all.filter(({ y }) => Number.isFinite(y) && y <= top);
      return curve({ ...labels, layers: { lines, ...(single === null ? { points: lines.filter(({ x }) => asked.includes(x)) } : { area: lines.filter(({ x }) => (lowerTail ? x <= single : x >= single)) }) } });
    },
  }];
}

// ---- ROC curves.
const diagonal = [{ x1: 0, y1: 0, x2: 1, y2: 1, dashed: true }];
const rocAxes = (t, W) => ({ xLabel: t('falsePositiveRate'), yLabel: W('accuracy.sensitivity') });
/** A result read from a file has null for the infinite thresholds at the two ends. */
const withEnds = (fit) => ({ ...fit, thresholds: fit.thresholds.map((value, i) => value ?? ((i === 0) === (fit.direction === '<') ? -Infinity : Infinity)) });
function rocFigures({ T, W, t, value, columns }) {
  const fit = withEnds(value);
  const named2 = [W('accuracy.sensitivity'), W('accuracy.specificity')];
  const predictor = columns.find(({ type }) => ['number', 'integer'].includes(type));
  const measure = madeColumn('__value', predictor ? nameOf(predictor) : T('value'));
  const outcome = madeColumn('__level', T('outcome'), { type: 'text', role: 'nominal', levels: fit.levels.map(String) });
  const rows = [...fit.controls.map((item) => ({ __value: item, __level: String(fit.levels[0]) })), ...fit.cases.map((item) => ({ __value: item, __level: String(fit.levels[1]) }))];
  return [
    { id: 'roc', label: T('roc'), kind: 'roc', options: {}, note: `AUC = ${shownNumber(fit.auc)}`,
      payload: async () => {
        const { layers } = (await loadRStatsPlot()).rocPlotData(fit);
        return { ...rocAxes(t, W), layers: { diagonal: layers.diagonal, curve: layers.curve, best: layers.best } };
      } },
    { id: 'threshold', label: T('threshold'), kind: 'curve', options: { yMin: 0, yMax: 1 }, note: T('thresholdNote'),
      payload: curve({ xLabel: `${T('thresholdOf')}: ${nameOf(measure)}`, yLabel: '', ...named(named2), layers: {
        groups: named2,
        lines: [fit.sensitivities, fit.specificities].flatMap((values, k) => values.map((y, i) => ({ x: fit.thresholds[i], y, name: named2[k] })).filter(({ x }) => Number.isFinite(x))),
      } }) },
    { id: 'byOutcome', label: T('byOutcome'), kind: 'box', rows, y: measure, group: outcome, options: { boxPoints: 'all', violin: true, pointSize: pointSizeFor(rows.length / 2), legend: false } },
  ];
}
function rocLines({ T, W, t, value, fn }) {
  // With competing risks there are two definitions of a control (auc1, auc2); without them one (auc).
  const curves = fn === 'timeROC' ? value.times.map((time, i) => ({ name: `t = ${shownNumber(time)} (AUC ${shownNumber((value.auc1 ?? value.auc)[i] ?? NaN)})`, x: (value.fp1 ?? value.fp)[i], y: value.tp[i] }))
    : fn === 'survivalROC' ? [{ name: `t = ${shownNumber(value.predictTime)}`, x: value.fp, y: value.tp }]
      : [{ name: 'ROC', x: value.specificities.map((item) => 1 - item), y: value.sensitivities }];
  const usable = curves.filter(({ x, y }) => x.some(Number.isFinite) && y.some(Number.isFinite));
  if (!usable.length) return [];
  const groups = usable.map(({ name }) => name);
  return [{ id: 'roc', label: T('roc'), kind: 'curve', options: { xMin: 0, xMax: 1, yMin: 0, yMax: 1 }, ...(Number.isFinite(value.auc) ? { note: `AUC = ${shownNumber(value.auc)}` } : {}),
    payload: curve({ ...rocAxes(t, W), ...named(groups), layers: { groups: groups.length > 1 ? groups : [], segments: diagonal,
      lines: usable.flatMap(({ name, x, y }) => x.map((at, i) => ({ x: at, y: y[i], name })).filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y)).sort((a, b) => a.x - b.x || a.y - b.y)) } }) }];
}

// ---- Intervals, one per line.
function estimatesFigure({ T, id = 'intervals', rows, reference, log = false, xLabel, bare = xLabel, note }) {
  const lines = rows.filter(({ estimate }) => Number.isFinite(estimate)).map((row) => ({ ...row, text: estimateText(row) }));
  if (!lines.length || lines.length > 60) return [];
  return [{ id, label: T(id), kind: 'estimates', height: Math.max(220, 90 + 52 * lines.length), options: {}, ...(note ? { note } : {}), payload: { layers: { rows: lines, reference, log }, xLabel, bareLabels: { xLabel: bare }, yLabel: '', numeric: true } }];
}
/** The rows of a table of estimated marginal means, trends or contrasts ({ columns, data }). */
function marginalRows({ columns, data }) {
  const at = columns.indexOf('SE') - 1;
  const [lower, upper] = ['LCL', 'UCL'].map((end) => columns.find((name) => name.endsWith(end) || name === `${end === 'LCL' ? 'lower' : 'upper'}.CL`));
  if (at < 1 || !lower || !upper) return null;
  return { label: columns[at], rows: data[columns[at]].map((estimate, i) => ({ name: columns.slice(0, at).map((name) => data[name][i]).join(', '), estimate, lower: data[lower][i], upper: data[upper][i] })) };
}
function marginalFigure({ T, fn, value, record }) {
  const contrasts = value.estType === 'pairs' || value.estType === 'contrast' || value.columns?.[0] === 'contrast';
  const [xLabel, bare] = (contrasts ? ['difference', 'differenceOnly'] : ['estimateCi', 'estimateOnly']).map((key) => T(key));
  // A grid comes with the table of its intervals (generated/run.js); the other results are such a table.
  const table = value.columns ? value : record.result.intervals;
  const made = table ? marginalRows(table) : null;
  return made ? estimatesFigure({ T, rows: made.rows, reference: contrasts || (!value.columns && fn === 'emtrends') ? 0 : undefined, xLabel, bare }) : [];
}

// ---- Time series.
const seriesOf = (rows, variable) => rows.map((row) => (isNumber(row[variable.name]) ? Number(row[variable.name]) : NaN));
const line = (values, name, from = 1) => values.map((y, i) => ({ x: from + i, y, ...(name ? { name } : {}) })).filter(({ y }) => Number.isFinite(y));
function forecastFigure({ T, rows, value, columns }) {
  if (!Array.isArray(value.mean)) return [];
  const [series] = columns;
  const before = rows && series ? seriesOf(rows, series) : [];
  const start = before.length + 1;
  const groups = before.length ? [T('observed'), T('forecast')] : [];
  const last = before.at(-1);
  // Widest interval first, so the narrow one lies on it.
  const bands = (value.level ?? []).map((_, k) => k).reverse().map((k) => value.mean.map((_, i) => ({ x: start + i, lower: value.lower?.[i]?.[k], upper: value.upper?.[i]?.[k] })).filter(({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper)));
  return [{ id: 'forecast', label: T('forecast'), kind: 'curve', options: {}, ...(bands.some((band) => band.length) ? { note: T('forecastNote', { levels: value.level.map((level) => `${shownNumber(level)}%`).join(' / ') }) } : {}),
    payload: curve({ xLabel: T('time'), yLabel: series ? nameOf(series) : '', ...named(groups), layers: { groups, bands: bands.filter((band) => band.length),
      lines: [...(before.length ? line(before, groups[0]) : []), ...(Number.isFinite(last) ? [{ x: start - 1, y: last, name: groups[1] }] : []), ...line(value.mean, groups[1], start)] } }) }];
}
function decompositionFigures({ T, value }) {
  const remainder = value.remainder ?? value.random;
  if (![value.trend, value.seasonal, remainder].every((part) => Array.isArray(part) && !Array.isArray(part[0]))) return [];
  const { trend, seasonal } = value;
  const x = value.x ?? value.data ?? trend.map((item, i) => item + seasonal[i] + remainder[i]);
  const groups = [T('observed'), T('trend')];
  const part = (id, values) => ({ id, label: T(id), kind: 'curve', options: id === 'remainder' ? { refY: 0 } : {}, payload: curve({ xLabel: T('time'), yLabel: T(id), layers: { lines: line(values) } }) });
  return [
    { id: 'trend', label: T('trend'), kind: 'curve', options: {}, payload: curve({ xLabel: T('time'), yLabel: '', ...named(groups), layers: { groups, lines: [...line(x, groups[0]), ...line(trend, groups[1])] } }) },
    part('seasonal', seasonal), part('remainder', remainder),
  ];
}

// ---- A curve through the points of two columns.
function curveFigure({ T, x, y, rows, value, fitted, at }) {
  if (!x || !y || !rows) return [];
  const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
  const points = used.map((row) => ({ x: Number(row[x.name]), y: Number(row[y.name]) }));
  const lines = (fitted ? (fitted.length === used.length ? fitted.map((item, i) => ({ x: points[i].x, y: item })) : []) : value.x.map((item, i) => ({ x: item, y: at[i] })))
    .filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y)).sort((a, b) => a.x - b.x);
  if (!lines.length) return [];
  return [{ id: 'fittedCurve', label: T('fittedCurve'), kind: 'curve', options: { pointSize: pointSizeFor(points.length) }, payload: curve({ xLabel: nameOf(x), yLabel: nameOf(y), layers: { points, lines } }) }];
}
export function residualFigures({ T, residuals, fitted }) {
  if (!Array.isArray(residuals) || residuals.length < 3 || residuals.length !== fitted?.length || Array.isArray(residuals[0])) return [];
  const points = residuals.map((residual, index) => ({ __residual: residual, __fitted: fitted[index] }));
  const residual = madeColumn('__residual', T('residual'));
  const pointSize = pointSizeFor(points.length);
  return [
    { id: 'residualsFitted', label: T('residualsFitted'), kind: 'scatter', rows: points, x: madeColumn('__fitted', T('fittedValue')), y: residual, options: { refY: 0, pointSize } },
    { id: 'residualsQq', label: T('residualsQq'), kind: 'qq', rows: points, x: residual, options: { pointSize } },
  ];
}

// ---- Simple slopes: the model's lines at the moderator's values, and the slope along the moderator (generated/slopes.js).
function slopeFigures({ T, record, column }) {
  const { slopes } = record.result;
  const [pred, modx] = [column('options.pred'), column('options.modx')];
  if (!slopes || !pred || !modx) return [];
  const all = record.inputSnapshot?.dataset?.variables ?? [];
  const named2 = [...formulaNames(all)].find(([, name]) => name === slopes.outcome)?.[0];
  const outcome = all.find(({ id }) => id === named2);
  const outcomeName = outcome ? nameOf(outcome) : slopes.outcome;
  const nameAt = (at) => `${nameOf(modx)} = ${shownNumber(at)}`;
  const groups = [...new Set(slopes.lines.map(({ at }) => nameAt(at)))];
  const [low, high] = [slopes.along[0], slopes.along.at(-1)];
  const slopeNotes = () => [T('slopeAlongNote', { level: Number((100 * slopes.level).toFixed(4)) }), ...(slopes.bounds.length ? [T('slopeBounds', { values: slopes.bounds.map(shownNumber).join(', ') })] : [])];
  const ends = range(slopes.along.flatMap(({ lower, upper }) => [lower, upper]).filter(Number.isFinite));
  return [
    ...(groups.length ? [{ id: 'simpleSlopes', label: T('simpleSlopes'), kind: 'curve', options: {}, note: T('simpleSlopesNote'),
      payload: curve({ xLabel: nameOf(pred), yLabel: slopes.family === 'binomial' ? `${outcomeName} (${T('probabilityOf')})` : outcomeName, ...named(groups), layers: { groups: groups.length > 1 ? groups : [], lines: slopes.lines.map(({ at, x, y }) => ({ x, y, name: nameAt(at) })) } }) }] : []),
    ...(high.at > low.at ? [{ id: 'slopeAlong', label: T('slopeAlong'), kind: 'curve', options: { refY: 0 },
      note: slopeNotes().join(' '), noteFor: ({ showInterval }) => slopeNotes().slice(showInterval ? 0 : 1).join(' '),
      payload: curve({ xLabel: nameOf(modx), yLabel: `${T('slopeOf', { name: nameOf(pred) })}${slopes.link === 'identity' ? '' : ` (${slopes.link})`}`, intervals: true, layers: {
        lines: slopes.along.map(({ at, slope }) => ({ x: at, y: slope })), bands: [slopes.along.map(({ at, lower, upper }) => ({ x: at, lower, upper }))],
        segments: slopes.bounds.map((x) => ({ x1: x, x2: x, y1: ends[0], y2: ends[1], dashed: true })),
      } }) }] : []),
  ];
}

const MADE = {
  simSlopes: slopeFigures,
  johnsonNeyman: slopeFigures,
  /** The score in the two groups, for all rows and for the pairs; a row used in several pairs counts in each. */
  match({ T, value, rows, column }) {
    const [treatment, score] = [column('tr'), column('x')];
    if (!treatment || !score || !rows || !value.indexTreated?.length) return [];
    const used = rows.filter((row) => isNumber(row[score.name]) && row[treatment.name] !== null && row[treatment.name] !== undefined && row[treatment.name] !== '');
    if (used.length !== value.nobs) return [];
    const stages = [T('before'), T('after')];
    const made = [...used.map((row) => [stages[0], row]), ...[...value.indexTreated, ...value.indexControl].map((at) => [stages[1], used[at - 1]])]
      .map(([stage, row]) => ({ __stage: stage, __score: Number(row[score.name]), __group: String(row[treatment.name]) }));
    const treated = String(used[value.indexTreated[0] - 1][treatment.name]);
    const control = String(used[value.indexControl[0] - 1][treatment.name]);
    return [{ id: 'matchedScores', label: T('matchedScores'), kind: 'box', rows: made, xCategorical: true,
      x: madeColumn('__stage', T('matching'), { type: 'text', role: 'nominal', levels: stages }), y: madeColumn('__score', nameOf(score)), group: madeColumn('__group', nameOf(treatment), { type: 'text', role: 'nominal', levels: [control, treated] }),
      options: { boxPoints: 'all', pointSize: pointSizeFor(used.length / 2) }, note: T('matchedScoresNote', { pairs: value.indexTreated.length }) }];
  },
  powerFree1wayTest({ T, state, value }) {
    const { power: _power, ...options } = typedOptions(state);
    return powerCurve({ T, whole: true, xLabel: T('sizeFirst'), size: value.n, power: value.power, powerAt: ({ tests }, n) => tests.powerFree1wayTest(n, { ...options, delta: value.delta }).power });
  },
  // Only from the numbers typed in: the curves of a fitted ROC curve come from its data.
  powerRocTest({ T, state, value }) {
    if (!Number.isFinite(value.auc) || !(value.ncontrols > 0) || state.values?.curve || state.values?.roc1) return [];
    const { power: _power, ...options } = typedOptions(state);
    return powerCurve({ T, whole: true, xLabel: T('sizeCases'), size: value.ncases, power: value.power, powerAt: ({ tests }, n) => tests.powerRocTest({ ...options, auc: value.auc, ncases: n, ncontrols: (n * value.ncontrols) / value.ncases }).power });
  },
  diagnosticTests({ T, W, rows, columns }) {
    const table = rows?.filter((row) => columns.every((column) => isNumber(row[column.name]))).map((row) => columns.map((column) => Number(row[column.name])));
    return table?.length === 2 && columns.length === 2 ? [predictiveFigure(table, { T, W })] : [];
  },
  roc: rocFigures, survivalROC: rocLines, timeROC: rocLines, smoothRoc: rocLines,
  timeROCAucCurve: ({ T, value }) => [{ id: 'aucOverTime', label: T('aucOverTime'), kind: 'curve', options: { refY: 0.5 },
    payload: curve({ xLabel: T('time'), yLabel: 'AUC', intervals: true, layers: { lines: value.times.map((x, i) => ({ x, y: value.auc[i] })).filter(({ y }) => Number.isFinite(y)), bands: [value.times.map((x, i) => ({ x, lower: value.lower[i], upper: value.upper[i] })).filter(({ lower, upper }) => Number.isFinite(lower) && Number.isFinite(upper))] } }) }],
  mcreg({ T, rows, value, column }) {
    const [x, y] = [column('x'), column('y')];
    if (!x || !y || !rows) return [];
    const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
    const points = used.map((row) => ({ x: Number(row[x.name]), y: Number(row[y.name]) }));
    if (!points.length) return [];
    const [low, high] = range(points.map((point) => point.x));
    const { intercept: { estimate: a }, slope: { estimate: b } } = value;
    return [{ id: 'scatter', label: T('scatter'), kind: 'curve', options: { pointSize: pointSizeFor(points.length) }, note: T('identityNote'),
      payload: curve({ xLabel: nameOf(x), yLabel: nameOf(y), layers: { points, lines: [low, high].map((at) => ({ x: at, y: a + b * at })), segments: [{ x1: low, y1: low, x2: high, y2: high, dashed: true }] } }) }];
  },
  balTab({ T, value }) {
    const adjusted = value.diffAdj.some(Number.isFinite);
    const groups = [T('before'), ...(adjusted ? [T('after')] : [])];
    const lines = [value.diffUn, ...(adjusted ? [value.diffAdj] : [])].flatMap((values, k) => values.map((x, i) => ({ x, name: value.rows[i], group: groups[k] })).filter(({ x }) => Number.isFinite(x)));
    return lines.length ? [{ id: 'balance', label: T('balance'), kind: 'balance', height: Math.max(240, 100 + 30 * value.rows.length), options: {}, note: T('balanceNote'), payload: { xLabel: T('balanceAxis'), yLabel: '', numeric: true, groupField: 'group', groupLabel: '', layers: { groups, rows: lines, names: value.rows } } }] : [];
  },
  weightit({ T, value }) {
    if (!value.ps?.some(Number.isFinite)) return [];
    return [{ id: 'propensity', label: T('propensity'), kind: 'histogram', rows: value.ps.map((score, i) => ({ __score: score, __group: String(value.treat[i]) })), x: madeColumn('__score', T('propensity')),
      group: madeColumn('__group', T('group'), { type: 'text', role: 'nominal', levels: [...new Set(value.treat.map(String))].sort() }), options: {}, note: T('propensityNote') }];
  },
  TukeyHSD: ({ T, value }) => estimatesFigure({ T, xLabel: T('difference'), bare: T('differenceOnly'), reference: 0, rows: value.names.map((name, i) => ({ name, estimate: value.diff[i], lower: value.lwr[i], upper: value.upr[i] })) }),
  coxph: ({ T, value }) => estimatesFigure({ T, xLabel: T('hazard'), reference: 1, log: true, rows: (value.names ?? value.coefNames ?? []).map((name, i) => ({ name, estimate: Math.exp(value.coefficients[i]), lower: value.lower[i], upper: value.upper[i] })) }),
  crr: ({ T, value, columns }) => estimatesFigure({ T, xLabel: T('subHazard'), reference: 1, log: true, rows: value.names.map((name, i) => ({ name: crrName(name, i, value, columns), estimate: value.expCoef[i], lower: value.lower[i], upper: value.upper[i] })) }),
  btAbilities: ({ T, value, state, locale }) => [{ id: 'abilities', label: T('abilities'), kind: 'estimates', height: Math.max(220, 90 + 52 * value.levels.length), options: {}, note: T('abilitiesNote', { level: percent(levelOf(state), locale) }),
    noteFor: ({ showInterval }) => T(showInterval ? 'abilitiesNote' : 'abilitiesPlain', { level: percent(levelOf(state), locale) }),
    payload: ({ core }) => {
      const z = core.qnorm((1 + levelOf(state)) / 2);
      const rows = value.levels.map((name, i) => ({ name: String(name), estimate: value.ability[i], ...(value.se[i] > 0 ? { lower: value.ability[i] - z * value.se[i], upper: value.ability[i] + z * value.se[i] } : {}) }))
        .sort((a, b) => b.estimate - a.estimate).map((row) => ({ ...row, text: estimateText(row) }));
      return { layers: { rows, reference: 0, log: false }, xLabel: T('abilities'), yLabel: '', numeric: true };
    } }],
  glmnet({ T, value, state, columns }) {
    if (!value.beta?.length || !Number.isFinite(value.beta[0]?.[0])) return [];
    const names = (state.values?.x?.columns ?? []).flatMap((id) => columns.filter((item) => item.id === id)).map(nameOf);
    if (names.length !== value.beta[0].length || names.length > 30) return [];
    return [{ id: 'coefficientPath', label: T('coefficientPath'), kind: 'curve', options: { refY: 0 }, note: T('pathNote'),
      payload: curve({ xLabel: 'log(λ)', yLabel: T('coefficients'), ...named(names), layers: { groups: names.length > 1 ? names : [], lines: names.flatMap((name, j) => value.lambda.map((lambda, i) => ({ x: Math.log(lambda), y: value.beta[i][j], name }))) } }) }];
  },
  cvGlmnet: ({ T, value }) => {
    const xs = value.lambda.map(Math.log);
    return [{ id: 'validation', label: T('validation'), kind: 'curve', options: { refX: Math.log(value.lambdaMin), refXLabel: 'min' }, note: T('validationNote'),
      payload: curve({ xLabel: 'log(λ)', yLabel: T('validationError'), layers: { lines: xs.map((x, i) => ({ x, y: value.cvm[i] })), bands: [xs.map((x, i) => ({ x, lower: value.cvlo[i], upper: value.cvup[i] }))], segments: [{ x1: Math.log(value.lambda1se), x2: Math.log(value.lambda1se), y1: Math.min(...value.cvlo), y2: Math.max(...value.cvup), dashed: true }] } }) }];
  },
  hclust: ({ T, value }) => (value.order.length > 400 ? [] : [{ id: 'tree', label: T('tree'), kind: 'curve', options: { grid: false }, height: 420,
    payload: async () => {
      const { layers: { segments, leaves } } = (await loadRStatsPlot()).dendrogramData(value);
      return curve({ xLabel: '', yLabel: T('height'), layers: { segments, labels: leaves.length <= 60 ? leaves.map(({ x, y, label }) => ({ x, y, text: String(label ?? '') })) : [] } });
    } }]),
  silhouette({ T, value }) {
    const order = value.silWidth.map((y, i) => ({ y, name: String(value.cluster[i]) })).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }) || b.y - a.y);
    const groups = [...new Set(order.map(({ name }) => name))];
    return [{ id: 'silhouette', label: T('silhouette'), kind: 'curve', options: { refY: value.avgWidth, refYLabel: shownNumber(value.avgWidth) }, note: T('silhouetteNote'),
      payload: curve({ xLabel: T('byCluster'), yLabel: T('silhouette'), ...named(groups), layers: { groups: groups.length > 1 ? groups : [], bars: order.map((item, i) => ({ ...item, x: i + 1 })) } }) }];
  },
  nls({ T, value, rows, state, record }) {
    const all = record.inputSnapshot?.dataset?.variables ?? [];
    const formula = state.formula ?? '';
    const ids = formulaColumnIds(formula, formulaNames(all));
    const [y] = formulaColumnIds(formula.split('~')[0], formulaNames(all));
    const x = ids.filter((id) => id !== y);
    const find = (id) => all.find((item) => item.id === id);
    return [...(x.length === 1 ? curveFigure({ T, x: find(x[0]), y: find(y), rows, value, fitted: value.fitted }) : []), ...residualFigures({ T, residuals: value.residuals, fitted: value.fitted })];
  },
  loess({ T, value, rows, columns, column }) {
    const x = columns.filter((item) => item.id !== column('y')?.id);
    return [...(x.length === 1 ? curveFigure({ T, x: x[0], y: column('y'), rows, value, fitted: value.fitted }) : []), ...residualFigures({ T, residuals: value.residuals, fitted: value.fitted })];
  },
  isoreg: ({ T, value, rows, column }) => curveFigure({ T, x: column('x'), y: column('y'), rows, value: { x: value.isOrd ? value.x : value.ord.map((at) => value.x[at - 1]) }, at: value.yf }),
};
/** "cov12" → the name of the second column. */
function crrName(name, index, value, columns) {
  const covariates = columns.slice(2);
  return covariates.length === value.names.length ? nameOf(covariates[index]) : name;
}
const add = (names, make) => names.forEach((name) => { MADE[name] ??= make; });
add(POWER, powerFigure);
add(['powerCT', 'ssizeCT', 'powerEpi', 'ssizeEpi', 'powerStratify', 'ssizeStratify', 'powerEpiInt', 'powerPaired2x2', 'ssizePaired2x2'], argumentPowerFigure);
add(Object.keys(BY_BETA), betaPowerFigure);
add(Object.keys(FAMILIES).flatMap((family) => ['d', 'p', 'q'].map((letter) => letter + family)), distributionFigure);
add(['forecast', 'meanf', 'naive', 'snaive', 'rwf', 'ses', 'holt', 'hw', 'thetaf', 'croston', 'stlf', 'forecastEts', 'forecastStlm', 'forecastFromArima', 'forecastStlm'], forecastFigure);
add(['stl', 'mstl', 'decompose'], decompositionFigures);
add(['lowess', 'ksmooth', 'supsmu', 'smoothSpline'], ({ T, value, rows, column }) => [...curveFigure({ T, x: column('x'), y: column('y'), rows, value, at: value.y }), ...residualFigures({ T, residuals: value.residuals, fitted: value.fitted })]);
add(['lm', 'lmer', 'rlm'], ({ T, value }) => residualFigures({ T, residuals: value.residuals, fitted: value.fitted ?? value.fittedValues }));
add(['geeglm'], ({ T, value }) => (value.family === 'gaussian' ? residualFigures({ T, residuals: value.residuals, fitted: value.fitted ?? value.fittedValues }) : []));
add(['emmeans', 'emtrends', 'pairs', 'contrast', 'regrid', 'emmConfint', 'emmSummary'], marginalFigure);
add(['acf', 'pacf', 'ccf'], ({ T, t, value, fn }) => [{ id: 'correlogram', label: T('correlogram'), kind: fn, options: {},
  payload: async () => {
    const { layers } = (await loadRStatsPlot()).acfPlotData(value);
    return curve({ xLabel: t('lag'), yLabel: t(correlationName(fn, value.type)), layers: { band: layers.band, bars: layers.bars } });
  } }]);

// One column: its distribution.
const alone = (ids) => ({ T, rows, column, columns, slot }) => {
  const x = column('x') ?? slot('response')[0] ?? columns[0];
  if (!x || !rows || columns.length > 1 || !['number', 'integer'].includes(x.type)) return [];
  const used = rows.filter((row) => isNumber(row[x.name]));
  const kinds = { histogram: { kind: 'histogram' }, density: { kind: 'density' }, ecdf: { kind: 'ecdf' }, qq: { kind: 'qq', options: { pointSize: pointSizeFor(used.length) } }, box: { kind: 'box', options: { boxPoints: 'all', legend: false } } };
  return used.length < 2 ? [] : ids.map((id) => ({ id, label: T(id), rows: used, source: true, options: {}, ...kinds[id], ...(id === 'box' ? { y: x } : { x }) }));
};
add(['shapiroTest', 'adTest', 'lillieTest', 'cvmTest', 'sfTest', 'pearsonTest', 'jarqueBeraTest'], alone(['qq', 'histogram']));
add(['density'], alone(['density']));
add(['ecdf'], alone(['ecdf']));
add(['qqnorm', 'qqline'], alone(['qq']));
add(['hist', 'bwNrd', 'bwNrd0', 'skewness', 'kurtosis', 'mean', 'sd', 'median', 'variance'], alone(['histogram', 'box']));
add(['boxplotStats', 'fivenum', 'quantile', 'IQR', 'mad', 'grubbsTest'], alone(['box', 'histogram']));

MADE.corTest = ({ T, slot, column, rows, value, locale }) => {
  const [x, y] = [slot('x')[0] ?? column('x'), slot('y')[0] ?? column('y')];
  if (!x || !y || !rows || x.id === y.id) return [];
  const used = rows.filter((row) => isNumber(row[x.name]) && isNumber(row[y.name]));
  return [{ id: 'scatter', label: T('scatter'), kind: 'scatter', rows: used, x, y, source: true, options: { trend: true, band: true, ...levelGiven('bandLevel', value.confLevel), marginal: true, pointSize: pointSizeFor(used.length) }, note: T('lineNote', { level: percent(value.confLevel > 0 ? value.confLevel : 0.95, locale) }), noteFor: lineNote({ T, locale }) }];
};

export const RESULT_FIGURE_FUNCTIONS = Object.keys(MADE);
/** input: { fn, T, W, t, record, state, rows, value, column(path), columns (all chosen, in the order of the form), slot(name) } */
export const resultFigures = (input) => (Object.hasOwn(MADE, input.fn) ? MADE[input.fn](input) : []);
