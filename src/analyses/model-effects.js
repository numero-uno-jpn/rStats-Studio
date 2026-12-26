// What a model with interactions and curves says, for the tables and figures above the coefficients (model-effects-output.js):
// the effect of a column at each value of another one with the test of the difference, and a curve with its tests.
// Everything is an estimated marginal mean, a contrast or a joint test of rStats.js; only what to ask for is decided here.
import { readModel } from '../services/model-formula.js';

/** The coefficients of each shape of a number: one point more fixes the shape, so that a joint test covers all of it. */
const FREEDOM = { line: 1, square: 2, cube: 3, smooth: 3, log: 1, sqrt: 1 };
const LINE_POINTS = 41;

const isGiven = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
const spread = (low, high, n) => Array.from({ length: n }, (_, i) => low + ((high - low) * i) / (n - 1));

/** Differences between the slopes of neighbouring points: all are 0 on a straight line. */
function bends(at) {
  return Object.fromEntries(at.slice(2).map((_, i) => [`bend${i + 1}`, at.map((__, j) => {
    const [before, after] = [1 / (at[i + 1] - at[i]), 1 / (at[i + 2] - at[i + 1])];
    return { [i]: before, [i + 1]: -before - after, [i + 2]: after }[j] ?? 0;
  })]));
}

/** Whether a formula has more on its right side than columns side by side: only then there is something to say. */
export function hasAdditions(formula) {
  const model = readModel(formula);
  return Boolean(model && (model.products.length || model.terms.some(({ shape }) => !['line', 'category'].includes(shape))));
}

/**
 * { level, ratio, link, line, products: [{ a, b, aNumber, bNumber, from, to, more, rows: [{ contrast, at, estimate, lower, upper, stdError }], test, lines, reference }],
 *   curves: [{ name, any, bend, lines, reference }] }, or null when the model has neither.
 * `test`, `any`, `bend`: { statistic, df1, df2, p }; without df2 the statistic is a chi-square.
 * An entry that could not be computed is { …, failed: true }.
 * categories: the columns that are categories for the fit without a sign of it (their order was given beside the formula).
 * shownOrders: the order to show the categories of a column in, by formula name, where the reference is not the first of them.
 * emm: the functions of rStats.js; data: the columns by formula name; robust: robustVariance() (robust-errors.js) to use instead of the model's variances.
 * ratio: what the exponential of an effect is ("oddsRatio", …; the effects are then ratios), or null. link: the scale of effects
 *   that are neither differences of means nor ratios ("probit"). line: what the fitted lines show: "mean" or
 *   "probability" (the scale of the outcome), "against" (the effect against a middle value of the column: the rest has no level of its own) or null.
 */
export function modelEffects({ emm, quantile, fit, formula, data, level, robust = null, ratio = null, link = null, line = 'mean', categories = [], shownOrders = {} }) {
  const model = readModel(formula);
  if (!model) return null;
  const omitted = new Set(fit.naAction?.omitted ?? []);
  const numbers = new Map();
  const valuesOf = (name) => {
    if (!numbers.has(name)) numbers.set(name, Array.from(data[name] ?? []).filter((value, i) => isGiven(value) && !omitted.has(i)).map(Number));
    return numbers.get(name);
  };
  const termOf = (name) => model.terms.find((term) => term.name === name);
  // A column of codes can be a category for the fit without a factor() in the formula (its `levels` option).
  const orders = { ...(fit.formulaInfo?.xlevels ?? fit.xlevels), ...Object.fromEntries(categories.map((name) => [name, true])) };
  const isNumber = ({ name, shape }) => shape !== 'category' && !orders[name] && Array.from(data[name] ?? []).every((value) => value === null || value === undefined || value === '' || typeof value === 'number');
  const rangeOf = (name) => valuesOf(name).reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Infinity, -Infinity]);
  const quartiles = (name, probs) => probs.map((p) => quantile(valuesOf(name), p));
  const pointsFor = (term) => (isNumber(term) ? { [term.name]: spread(...rangeOf(term.name), FREEDOM[term.shape] + 1) } : {});

  const own = (grid) => {
    if (!robust) return grid;
    if (robust.vcov.vcov.length !== grid.cov.length) throw new Error('The model has coefficients that cannot be estimated.');
    return { ...grid, cov: robust.vcov.vcov, sd: 1, covExp: grid.covExp.map(() => 0) };
  };
  const df = robust?.df === undefined ? {} : { df: robust.df };
  const summary = (grid) => emm.emmSummary(grid, { level, infer: [true, false], adjust: 'none', ...df }).data;
  const joint = (grid) => {
    const { df1, df2, 'F.ratio': f, Chisq: square, 'p.value': p } = emm.emmTest(grid, { joint: true, ...df }).data;
    return square && !Number.isFinite(df2[0]) ? { statistic: square[0], df1: df1[0], df2: null, p: p[0] } : { statistic: f[0], df1: df1[0], df2: df2[0], p: p[0] };
  };
  const means = (specs, options) => own(emm.emmeans(fit, specs, options));
  const limitsOf = (table, i) => ({ lower: (table['lower.CL'] ?? table['asymp.LCL'])[i], upper: (table['upper.CL'] ?? table['asymp.UCL'])[i] });
  const shown = ratio ? Math.exp : (value) => value;
  const effectOf = (table, i, column = 'estimate') => {
    const { lower, upper } = limitsOf(table, i);
    return { estimate: shown(table[column][i]), lower: shown(lower), upper: shown(upper), stdError: table.SE[i] };
  };
  /** Where the rows of each value of `by` lie along x: a line is not drawn beyond them. A number goes with the nearest of its values. */
  const extents = (x, by, places) => {
    const numeric = places.every((place) => typeof place === 'number');
    const found = new Map(places.map((place) => [String(place), [Infinity, -Infinity]]));
    Array.from(data[x]).forEach((value, i) => {
      const other = data[by][i];
      if (!isGiven(value) || omitted.has(i) || other === null || other === undefined || other === '') return;
      const place = numeric ? places.reduce((best, item) => (Math.abs(item - other) < Math.abs(best - other) ? item : best)) : other;
      const range = found.get(String(place));
      if (range) [range[0], range[1]] = [Math.min(range[0], Number(value)), Math.max(range[1], Number(value))];
    });
    return found;
  };
  const inOrder = (name) => (shownOrders[name] ? { [name]: shownOrders[name] } : {});
  /** The fitted line along a number, one for each value of `by`: { lines, reference }. */
  const linesOf = (x, by, at = {}) => {
    if (!line) return {};
    const points = spread(...rangeOf(x), LINE_POINTS);
    const reference = line === 'against' ? quantile(valuesOf(x), 0.5) : null;
    const others = points.filter((value) => value !== reference);
    const grid = means([x], { ...(by ? { by } : {}), at: { ...at, [x]: reference === null ? points : [reference, ...others] } });
    let found;
    if (reference === null) {
      const table = emm.emmSummary(grid, { level, infer: [true, false], adjust: 'none', type: 'response', ...df }).data;
      const mean = ['emmean', 'response', 'prob', 'rate'].map((key) => table[key]).find(Boolean);
      found = table[x].map((value, i) => ({ x: Number(value), y: mean[i], ...limitsOf(table, i), ...(by ? { name: table[by][i] } : {}) }));
    } else {
      const against = Object.fromEntries(others.map((_, i) => [`p${i}`, [-1, ...others.map((__, j) => (i === j ? 1 : 0))]]));
      const table = summary(emm.contrast(grid, against));
      found = table.estimate.map((_, i) => {
        const { estimate: y, lower, upper } = effectOf(table, i);
        return { x: others[i % others.length], y, lower, upper, ...(by ? { name: table[by][i] } : {}) };
      });
      const one = shown(0);
      found.push(...(by ? [...new Set(found.map(({ name }) => name))].map((name) => ({ name })) : [{}]).map((rest) => ({ x: reference, y: one, lower: one, upper: one, ...rest })));
      found.sort((p, q) => p.x - q.x);
    }
    if (by) {
      const places = [...new Set(found.map(({ name }) => name))];
      const ranges = extents(x, by, places);
      found = places.flatMap((place) => found.filter(({ name, x: at }) => name === place && at >= ranges.get(String(place))[0] && at <= ranges.get(String(place))[1]));
    }
    return { lines: found.map((point) => (by ? { ...point, name: String(point.name) } : point)), reference };
  };

  const products = model.products.filter((names) => names.length === 2).map((names) => {
    const [first, second] = names.map(termOf);
    const [a, b] = names;
    const [aNumber, bNumber] = [first, second].map(isNumber);
    const entry = { a, b, aNumber, bNumber, straight: first.shape === 'line', more: model.products.some((others) => others.length > 2 && names.every((name) => others.includes(name))) };
    try {
      // A number that changes the effect is taken at a low, a middle and a high value; a few values, as they are.
      const seen = bNumber ? [...new Set(valuesOf(b))].sort((x, y) => x - y) : [];
      const at = bNumber ? { [b]: seen.length <= 3 ? seen : [...new Set(quartiles(b, [0.25, 0.5, 0.75]))] } : inOrder(b);
      let table;
      let column = 'estimate';
      let compared = [];
      if (!aNumber) {
        const grid = means([a], { by: b, at });
        const levels = [...new Set(summary(grid)[a])];
        // Categories written as numbers come by their size, whatever the reference of the model is.
        const base = (Array.isArray(orders[a]) ? orders[a] : orders[`factor(${a})`])?.[0];
        const ref = Math.max(0, levels.findIndex((name) => String(name) === String(base)));
        // Named by its categories: the engine writes the name of the column before those that are numbers.
        compared = levels.filter((_, i) => i !== ref).map((name) => `${name} - ${levels[ref]}`);
        table = summary(emm.contrast(grid, 'trt.vs.ctrl', { ref: ref + 1 }));
      } else if (entry.straight) {
        table = summary(own(emm.emtrends(fit, [b], { var: a, at })));
        column = `${a}.trend`;
      } else {
        [entry.from, entry.to] = quartiles(a, [0.25, 0.75]);
        table = summary(emm.contrast(means([a], { by: b, at: { ...at, [a]: [entry.from, entry.to] } }), 'consec'));
      }
      entry.quartiles = bNumber && seen.length > 3;
      entry.rows = table[column].map((_, i) => ({ contrast: aNumber ? '' : compared[i % compared.length], at: table[b][i], ...effectOf(table, i, column) }));
      entry.test = joint(emm.contrast(means([a, b], { at: { ...pointsFor(first), ...pointsFor(second) } }), undefined, { interaction: 'consec' }));
      if (aNumber) Object.assign(entry, linesOf(a, b, at));
      // A line of each category against its own middle would hide the difference between the categories: the effect is told instead.
      else if (bNumber && line !== 'against') Object.assign(entry, linesOf(b, a, inOrder(a)));
      return entry;
    } catch (error) {
      console.warn('The effects of an interaction could not be computed.', error);
      return { ...entry, failed: true };
    }
  });

  const crossed = new Set(model.products.flat());
  const curves = model.terms.filter((term) => isNumber(term) && term.shape !== 'line' && !crossed.has(term.name)).map((term) => {
    const { name } = term;
    try {
      const at = pointsFor(term)[name];
      const grid = means([name], { at: { [name]: at } });
      return { name, any: joint(emm.contrast(grid, 'consec')), bend: at.length > 2 ? joint(emm.contrast(grid, bends(at))) : null, ...linesOf(name) };
    } catch (error) {
      console.warn('A curve could not be computed.', error);
      return { name, failed: true };
    }
  });
  return products.length || curves.length ? { level, ratio, link, line, repeated: model.random.length > 0, products, curves } : null;
}
