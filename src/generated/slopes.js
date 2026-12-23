// What the figures of simple slopes need and the result does not have (generated/result-figures.js): the lines of the model
// at the moderator's values and the slope along the moderator. Made with the run, where the fitted model is at hand.

const COUNT = 60;
const between = ([low, high], count) => Array.from({ length: count + 1 }, (_, i) => low + ((high - low) * i) / count);
const rangeOf = (values) => values.filter((value) => typeof value === 'number' && Number.isFinite(value)).reduce(([low, high], value) => [Math.min(low, value), Math.max(high, value)], [Infinity, -Infinity]);

/**
 * args: those of the call, [fit, data, options]; load(area): the functions of an area. Returns null for other functions, else
 * { outcome (its name in the formula), family, link, lines: [{ at, x, y }] (at: the moderator), along: [{ at, slope, lower, upper }],
 *   bounds, level }; lines is empty where the model gives none.
 */
export async function slopesFor(fn, args, value, load) {
  if (!['simSlopes', 'johnsonNeyman'].includes(fn) || !args) return null;
  const [fit, data, options] = args;
  const { pred, modx, robust } = options;
  const { simSlopes } = await load('causal');
  const jn = fn === 'johnsonNeyman' ? value : value.jn;
  const level = fn === 'johnsonNeyman' ? 1 - (options.alpha ?? 0.05) : options.ciWidth ?? 0.95;
  const slopes = (more) => simSlopes(fit, data, { pred, modx, ciWidth: level, johnsonNeyman: false, ...(robust === undefined ? {} : { robust }), ...more });
  const [low, high] = jn?.modrange ?? rangeOf(data[modx]);
  const grid = slopes({ modxValues: between([low, high], COUNT) });
  const found = {
    outcome: String(fit.formula).split('~')[0].trim(), family: fit.family?.family ?? fit.family ?? 'gaussian', link: fit.link ?? 'identity', level,
    along: grid.values.map((at, i) => ({ at, slope: grid.estimate[i], lower: grid.lower[i], upper: grid.upper[i] })),
    // Beyond the data a bound says nothing.
    bounds: (jn && !jn.failed ? jn.bounds : []).filter((bound) => bound >= low && bound <= high),
    lines: [],
  };
  try {
    const { emmeans, emmSummary } = await load('emmeans');
    const values = fn === 'simSlopes' ? value.values : slopes({}).values;
    const { columns, data: table } = emmSummary(emmeans(fit, [pred, modx], { at: { [pred]: between(rangeOf(data[pred]), found.link === 'identity' ? 1 : COUNT), [modx]: values } }), { type: 'response' });
    const estimate = table[columns[columns.indexOf('SE') - 1]];
    found.lines = estimate.map((y, i) => ({ at: table[modx][i], x: table[pred][i], y })).filter(({ y }) => Number.isFinite(y));
  } catch { /* the slopes alone */ }
  return found;
}
