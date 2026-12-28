// The comparison of an outcome after matching or weighting, with the same comparison before it. The estimates, their variances
// and tests are those of rStats.js; which people, sets and weights they are given comes from the design (design.js), which
// never sees the outcome. (docs/PROPENSITY_SCORE_PLAN.ja.md)
import { present } from '../../charts/chart-names.js';
import { eventLevels } from '../../services/event-coding.js';
import { DesignProblem, weightedSummary } from './design.js';
import { matchedSets } from './sets.js';

const nameOf = (variable) => variable.label || variable.name;
const isNumber = (value) => present(value) && Number.isFinite(Number(value));

/** 1 for the chosen value, 0 for the other one, null where it is missing. */
function coded(rows, variable, event) {
  const cells = rows.map((row) => row[variable.name]);
  let pair;
  try { pair = eventLevels(cells, event); } catch (error) {
    if (!error.code) throw error;
    throw new DesignProblem(error.code === 'statusTooManyValues' ? 'outcomeValues' : 'outcomeEvent', { name: nameOf(variable) });
  }
  return cells.map((cell) => (present(cell) ? Number(String(cell) === String(pair[1])) : null));
}

/** Why the variance cannot take into account that the weights were estimated: the key of a note, or null where it can. */
function weightsTakenAsFixed({ design }) {
  if (design.trim) return 'psErrorsTrimmed';
  if (design.link && design.link !== 'logit') return 'psErrorsLink';
  return design.converged === false ? 'psErrorsNotEstimated' : null;
}

/**
 * @param {object} given rows (those of the design, in its order), design, weightit (the weights as rStats.js made them) and
 *   causal (its functions for them), for weighting; outcome { type: 'continuous' | 'binary' | 'survival',
 *   variable, event, time }, confLevel, core (rStats.js), multivariate, plot (for survival)
 */
export function compareOutcome({ rows, design, weightit, causal, outcome, confLevel, core, multivariate, plot }) {
  const { type, variable, event, time } = outcome;
  const { treat, weights } = design;
  const matching = design.method === 'match';
  const values = type === 'continuous' ? rows.map((row) => (isNumber(row[variable.name]) ? Number(row[variable.name]) : null)) : coded(rows, variable, event);
  const times = type === 'survival' ? rows.map((row) => (isNumber(row[time.name]) ? Number(row[time.name]) : null)) : null;
  if (times?.some((value) => value !== null && value < 0)) throw new DesignProblem('outcomeTime', { name: nameOf(time) });
  const known = [...rows.keys()].filter((i) => values[i] !== null && (!times || times[i] !== null));
  const inDesign = known.filter((i) => weights[i] > 0);
  const sets = matching ? matchedSets(design) : null;

  // After weighting, the models of the engine that add the uncertainty of the estimated weights to the variance. They get
  // everybody whose weight was estimated, also without an outcome. `fixed`: why they cannot be used, or null.
  let fixed = matching ? null : weightsTakenAsFixed({ design });
  function withEstimatedWeights(fitted) {
    if (fixed || matching) return null;
    try { return fitted(); } catch (error) {
      // The engine says so where the equations of the weights have no answer (groups that are nearly told apart).
      if (!(error instanceof RangeError) || !error.message.startsWith('vcov = "asympt" is not available')) throw error;
      fixed = 'psErrorsNotEstimated';
      return null;
    }
  }
  const numbersOf = (fit, at, shown) => ({ estimate: shown(fit.coefficients[at]), stdError: fit.se[at], lower: shown(fit.lower[at]), upper: shown(fit.upper[at]), p: fit.pValue[at] });

  // One comparison: the people, their weights, and the sets that belong together.
  function effect(when, people, own, cluster) {
    const x = people.map((i) => treat[i]);
    const y = people.map((i) => values[i]);
    const groups = [0, 1].map((group) => people.filter((i) => treat[i] === group));
    if (groups.some((members) => members.length < 2)) throw new DesignProblem('outcomeFew', { name: nameOf(variable), level: design.levels[groups[0].length < 2 ? 0 : 1] });
    const described = groups.map((members) => ({
      n: members.length,
      ...(type === 'survival' ? {} : weightedSummary(multivariate, members.map((i) => values[i]), members.map((i) => own[i]))),
      ...(type === 'continuous' ? {} : { events: members.filter((i) => values[i] === 1).length }),
    }));
    const line = { when, groups: described };
    // Where a group has no event, or nothing else, a ratio is 0 or infinite: no number stands for it.
    const [noEvent, allEvents] = [({ events }) => events === 0, ({ n, events }) => events === n].map((is) => type !== 'continuous' && described.some(is));
    if (type === 'survival' && noEvent) return { line: { ...line, none: true } };
    if (type === 'continuous' && new Set(y).size < 2) throw new DesignProblem('outcomeConstant', { name: nameOf(variable) });
    const given = people.map((i) => own[i]);
    if (type === 'survival') {
      // Ties as in the comparison before the adjustment.
      const own = when === 'after' ? withEstimatedWeights(() => causal.coxphWeightit(times, values.map((value, i) => (times[i] === null ? null : value)), treat, { weightit, ties: 'efron', confLevel })) : null;
      if (own) return { fit: own, line: { ...line, ...numbersOf(own, 0, Math.exp) } };
      const fit = core.coxph(people.map((i) => times[i]), y, x.map((value) => [value]), { weights: given, robust: true, confLevel, ...(cluster ? { cluster: people.map((i) => String(cluster[i])) } : {}) });
      return { fit, line: { ...line, estimate: Math.exp(fit.coefficients[0]), stdError: fit.robustSe[0], lower: fit.lower[0], upper: fit.upper[0], p: fit.pValue[0] } };
    }
    // The group as the only predictor. The family says what is compared: means or shares (their difference), shares (their
    // ratio) or odds. The standard error of a ratio is that of its logarithm.
    const compare = (family) => {
      const shown = family === 'gaussian' ? (value) => value : Math.exp;
      if (when === 'after' && !matching) {
        const own = withEstimatedWeights(() => (family === 'gaussian' ? causal.lmWeightit(treat, values, { weightit, confLevel })
          : causal.glmWeightit(treat, values, { weightit, family: family === 'quasibinomial' ? 'binomial' : family, confLevel })));
        if (own) return { fit: own, numbers: numbersOf(own, 1, shown) };
        const fit = core.svyglm(x, y, { weights: given, family });
        const limits = core.coefci(fit.glm, { vcov: fit.vcov, df: fit.dfResidual, level: confLevel });
        return { fit, numbers: { estimate: shown(fit.coefficients[1]), stdError: fit.se[1], lower: shown(limits.lower[1]), upper: shown(limits.upper[1]), p: fit.pValue[1] } };
      }
      const model = family === 'gaussian' ? core.lm('outcome ~ treat', { outcome: y, treat: x }, { weights: given }) : core.glm('outcome ~ treat', { outcome: y, treat: x }, { family, weights: given });
      const variance = core.vcovCL(model, cluster ? { cluster: people.map((i) => String(cluster[i])) } : {});
      const [tests, limits] = [core.coeftest(model, { vcov: variance }), core.coefci(model, { vcov: variance, level: confLevel })];
      return { fit: tests, numbers: { estimate: shown(tests.estimate[1]), stdError: tests.stdError[1], lower: shown(limits.lower[1]), upper: shown(limits.upper[1]), p: tests.pValue[1] } };
    };
    if (type === 'continuous') {
      const { fit, numbers } = compare('gaussian');
      return { fit, line: { ...line, ...numbers } };
    }
    const none = { none: true };
    const odds = noEvent || allEvents ? { numbers: none } : compare('quasibinomial');
    const risks = {
      difference: new Set(y).size < 2 ? none : compare('gaussian').numbers,
      ratio: noEvent ? none : compare('quasipoisson').numbers,
    };
    return { fit: odds.fit, line: { ...line, ...odds.numbers, risks } };
  }

  const before = effect('before', known, rows.map(() => 1), null);
  const after = effect('after', inDesign, weights, sets);
  const fits = after.fit ? [after.fit] : [];

  // The share still without the event, over time. After matching, the variance of a curve sums over the people of a set in it.
  const curve = (people, own, cluster) => {
    const fit = core.survfit(people.map((i) => times[i]), people.map((i) => values[i]), {
      group: people.map((i) => design.levels[treat[i]]), levels: { group: design.levels }, weights: people.map((i) => own[i]), confInt: confLevel,
      ...(own === weights ? { robust: true } : {}), ...(cluster ? { cluster: people.map((i) => String(cluster[i])) } : {}),
    });
    // The groups are named "group=…" there, in the order of the levels.
    const { layers: { steps, censor }, meta } = plot.survPlotData(fit);
    const plain = (rows, keys) => rows.map((row) => ({ group: design.levels[meta.groups.indexOf(row.group)], ...Object.fromEntries(keys.map((key) => [key, row[key]])) }));
    return {
      bounded: true, steps: plain(steps, ['x', 'y', 'ymin', 'ymax']), censor: plain(censor ?? [], ['x', 'y', 'n']),
      medians: fit.median.map((limits) => [...limits]),
    };
  };
  const curves = type === 'survival' ? { before: curve(known, rows.map(() => 1), null), after: curve(inDesign, weights, sets) } : null;

  // Within the sets: only those with somebody of both groups say something.
  let within = null;
  if (matching && type === 'binary') {
    const members = new Map();
    for (const i of inDesign) members.set(sets[i], [...(members.get(sets[i]) ?? []), i]);
    const whole = [...members.values()].filter((people) => new Set(people.map((i) => treat[i])).size === 2);
    const people = whole.flat();
    const count = (set, group, value) => set.filter((i) => treat[i] === group && values[i] === value).length;
    const tables = whole.map((set) => [[count(set, 1, 1), count(set, 1, 0)], [count(set, 0, 1), count(set, 0, 0)]]);
    // Sets in which the groups differ, for and against: with none on one side the ratio is 0 or infinite.
    const towards = (group) => tables.some((table) => table[group][0] > 0 && table[1 - group][1] > 0);
    within = { sets: whole.length, left: members.size - whole.length, rows: [] };
    if (whole.length > 1 && towards(0) && towards(1)) {
      const conditional = core.clogit(people.map((i) => values[i]), people.map((i) => [treat[i]]), people.map((i) => String(sets[i])), { confLevel });
      const pooled = core.mantelhaenTest(tables, { confLevel });
      const [lower, upper] = pooled.confInt;
      within.rows = [
        { id: 'conditional', estimate: Math.exp(conditional.coefficients[0]), stdError: conditional.se[0], lower: conditional.lower[0], upper: conditional.upper[0], p: conditional.p[0] },
        { id: 'pooled', estimate: Array.isArray(pooled.estimate) ? pooled.estimate[0] : pooled.estimate, stdError: conditional.se[0], lower, upper, p: pooled.pValue },
      ];
      fits.push(conditional, pooled);
    }
  }
  // Sets in which somebody has no outcome.
  const broken = sets ? new Set([...rows.keys()].filter((i) => weights[i] > 0 && !inDesign.includes(i)).map((i) => sets[i])).size : 0;
  return {
    fits: fits.map(({ coxZphData: _zph, residualInputs: _residuals, ...fit }) => fit),
    outcome: {
      type, name: nameOf(variable), ...(type === 'continuous' ? {} : { event: String(event) }), confLevel, effects: [before.line, after.line], ...(matching ? {} : { errors: fixed ?? 'psErrorsEstimated' }), within, ...(curves ? { curves } : {}),
      missing: rows.length - known.length, missingInDesign: weights.filter((weight) => weight > 0).length - inDesign.length, broken,
      warnings: [...new Set([...(after.fit?.warnings ?? [])])],
    },
  };
}
