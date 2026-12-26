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

/**
 * { level, products: [{ a, b, aNumber, bNumber, from, to, rows: [{ contrast, at, estimate, lower, upper }], test, lines }],
 *   curves: [{ name, any, bend, lines }] }, or null when the model has neither. `test`, `any`, `bend`: { statistic, df1, df2, p }.
 * An entry that could not be computed is { …, failed: true }.
 * emm: the functions of rStats.js; data: the columns by formula name; robust: robustVariance() (robust-errors.js) to use instead of the model's variances.
 */
export function modelEffects({ emm, quantile, fit, formula, data, level, robust = null }) {
  const model = readModel(formula);
  if (!model) return null;
  const omitted = new Set(fit.naAction?.omitted ?? []);
  const numbers = new Map();
  const valuesOf = (name) => {
    if (!numbers.has(name)) numbers.set(name, Array.from(data[name] ?? []).filter((value, i) => isGiven(value) && !omitted.has(i)).map(Number));
    return numbers.get(name);
  };
  const termOf = (name) => model.terms.find((term) => term.name === name);
  const isNumber = ({ name, shape }) => shape !== 'category' && Array.from(data[name] ?? []).every((value) => value === null || value === undefined || value === '' || typeof value === 'number');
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
    const { df1, df2, 'F.ratio': f, 'p.value': p } = emm.emmTest(grid, { joint: true, ...df }).data;
    return { statistic: f[0], df1: df1[0], df2: df2[0], p: p[0] };
  };
  const means = (specs, options) => own(emm.emmeans(fit, specs, options));
  const limitsOf = (table, i) => ({ lower: table['lower.CL'][i], upper: table['upper.CL'][i] });
  /** The fitted means along a number, a line for each value of `by`. */
  const linesOf = (x, by, at = {}) => {
    const table = summary(means([x], { ...(by ? { by } : {}), at: { ...at, [x]: spread(...rangeOf(x), LINE_POINTS) } }));
    return table[x].map((value, i) => ({ x: Number(value), y: table.emmean[i], ...limitsOf(table, i), ...(by ? { name: String(table[by][i]) } : {}) }));
  };

  const products = model.products.filter((names) => names.length === 2).map((names) => {
    const [first, second] = names.map(termOf);
    const [a, b] = names;
    const [aNumber, bNumber] = [first, second].map(isNumber);
    const entry = { a, b, aNumber, bNumber, straight: first.shape === 'line' };
    try {
      // A number that changes the effect is taken at a low, a middle and a high value; a few values, as they are.
      const seen = bNumber ? [...new Set(valuesOf(b))].sort((x, y) => x - y) : [];
      const at = bNumber ? { [b]: seen.length <= 3 ? seen : [...new Set(quartiles(b, [0.25, 0.5, 0.75]))] } : {};
      let table;
      let column = 'estimate';
      if (!aNumber) table = summary(emm.contrast(means([a], { by: b, at }), 'trt.vs.ctrl'));
      else if (entry.straight) {
        table = summary(own(emm.emtrends(fit, [b], { var: a, at })));
        column = `${a}.trend`;
      } else {
        [entry.from, entry.to] = quartiles(a, [0.25, 0.75]);
        table = summary(emm.contrast(means([a], { by: b, at: { ...at, [a]: [entry.from, entry.to] } }), 'consec'));
      }
      entry.quartiles = bNumber && seen.length > 3;
      entry.rows = table[column].map((estimate, i) => ({ contrast: aNumber ? '' : String(table.contrast[i]), at: table[b][i], estimate, ...limitsOf(table, i) }));
      entry.test = joint(emm.contrast(means([a, b], { at: { ...pointsFor(first), ...pointsFor(second) } }), undefined, { interaction: 'consec' }));
      if (aNumber) entry.lines = linesOf(a, b, at);
      else if (bNumber) entry.lines = linesOf(b, a);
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
      return { name, any: joint(emm.contrast(grid, 'consec')), bend: at.length > 2 ? joint(emm.contrast(grid, bends(at))) : null, lines: linesOf(name) };
    } catch (error) {
      console.warn('A curve could not be computed.', error);
      return { name, failed: true };
    }
  });
  return products.length || curves.length ? { level, products, curves } : null;
}
