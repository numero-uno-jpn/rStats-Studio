// The comparison of an outcome after matching or weighting, with the same comparison before it. The estimates, their variances
// and tests are those of rStats.js; which people, sets and weights they are given comes from the design (design.js), which
// never sees the outcome. (docs/PROPENSITY_SCORE_PLAN.ja.md)
import { present } from '../../charts/chart-names.js';
import { eventLevels } from '../../services/event-coding.js';
import { DesignProblem, weightedSummary } from './design.js';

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

/** The set of each person: that of the one whose partners were looked for. null without a partner. */
export function matchedSets({ pairs, estimand, treat }) {
  const sets = treat.map(() => null);
  pairs.treated.forEach((treated, i) => {
    const control = pairs.control[i];
    const set = estimand === 'ATC' ? control : treated;
    sets[treated] = set;
    sets[control] = set;
  });
  return sets;
}

/**
 * @param {object} given rows (those of the design, in its order), design, outcome { type: 'continuous' | 'binary' | 'survival',
 *   variable, event, time }, confLevel, core (rStats.js), multivariate
 */
export function compareOutcome({ rows, design, outcome, confLevel, core, multivariate }) {
  const { type, variable, event, time } = outcome;
  const { treat, weights } = design;
  const matching = design.method === 'match';
  const values = type === 'continuous' ? rows.map((row) => (isNumber(row[variable.name]) ? Number(row[variable.name]) : null)) : coded(rows, variable, event);
  const times = type === 'survival' ? rows.map((row) => (isNumber(row[time.name]) ? Number(row[time.name]) : null)) : null;
  if (times?.some((value) => value !== null && value < 0)) throw new DesignProblem('outcomeTime', { name: nameOf(time) });
  const known = [...rows.keys()].filter((i) => values[i] !== null && (!times || times[i] !== null));
  const inDesign = known.filter((i) => weights[i] > 0);
  const sets = matching ? matchedSets(design) : null;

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
    if (type !== 'continuous' && described.some(({ n, events }) => events === 0 || (type === 'binary' && events === n))) return { line: { ...line, none: true } };
    if (type === 'continuous' && new Set(y).size < 2) throw new DesignProblem('outcomeConstant', { name: nameOf(variable) });
    const given = people.map((i) => own[i]);
    if (type === 'survival') {
      const fit = core.coxph(people.map((i) => times[i]), y, x.map((value) => [value]), { weights: given, robust: true, confLevel, ...(cluster ? { cluster: people.map((i) => String(cluster[i])) } : {}) });
      return { fit, line: { ...line, estimate: Math.exp(fit.coefficients[0]), stdError: fit.robustSe[0], lower: fit.lower[0], upper: fit.upper[0], p: fit.pValue[0] } };
    }
    const ratio = type === 'binary' ? Math.exp : (value) => value;
    const family = type === 'binary' ? 'quasibinomial' : 'gaussian';
    if (when === 'after' && !matching) {
      const fit = core.svyglm(x, y, { weights: given, family });
      const limits = core.coefci(fit.glm, { vcov: fit.vcov, df: fit.dfResidual, level: confLevel });
      return { fit, line: { ...line, estimate: ratio(fit.coefficients[1]), stdError: fit.se[1], lower: ratio(limits.lower[1]), upper: ratio(limits.upper[1]), p: fit.pValue[1] } };
    }
    const model = type === 'binary' ? core.glm(x, y, { family, weights: given }) : core.lm(x, y, { weights: given });
    const variance = core.vcovCL(model, cluster ? { cluster: people.map((i) => String(cluster[i])) } : {});
    const [tests, limits] = [core.coeftest(model, { vcov: variance }), core.coefci(model, { vcov: variance, level: confLevel })];
    return { fit: tests, line: { ...line, estimate: ratio(tests.estimate[1]), stdError: tests.stdError[1], lower: ratio(limits.lower[1]), upper: ratio(limits.upper[1]), p: tests.pValue[1] } };
  }

  const before = effect('before', known, rows.map(() => 1), null);
  const after = effect('after', inDesign, weights, sets);
  const fits = after.fit ? [after.fit] : [];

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
      type, name: nameOf(variable), ...(type === 'continuous' ? {} : { event: String(event) }), confLevel, effects: [before.line, after.line], within,
      missing: rows.length - known.length, missingInDesign: weights.filter((weight) => weight > 0).length - inDesign.length, broken,
      warnings: [...new Set([...(after.fit?.warnings ?? [])])],
    },
  };
}
