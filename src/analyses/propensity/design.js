// The design of a propensity score analysis: who is compared with whom, and how alike the groups are before and after.
// weightit → match (on the logit of the score) or trimWeights and weightSummary → balTab, all of rStats.js. The outcome has
// no part in it. (docs/PROPENSITY_SCORE_PLAN.ja.md)
import { withFixedDraws } from '../../generated/run.js';
import { loadRStatsArea } from '../../services/rstats.js';
import { orderedLevels } from '../../services/data-definitions.js';
import { limitsOf } from '../../services/limits.js';
import { plainText } from '../../services/formula-words.js';
import { missingByGroup } from '../missing-by-group.js';
import { addedColumns, covariateColumns, covariateName, isAmount, isCertain, termsOf, usablePlaces } from '../../services/propensity.js';

/** Why there is no design: `key` of i18n/options (ps.problem.<key>) with its values. */
export class DesignProblem extends Error {
  constructor(key, values = {}) {
    super(key);
    Object.assign(this, { key, values });
  }
}

/** Links that a way of estimating the score has. */
export const LINKS = { glm: ['logit', 'probit', 'cauchit', 'cloglog'], cbps: ['logit', 'probit', 'cauchit', 'cloglog'] };
/** Overlap weights exist only for scores of a model. */
export const allowsOverlap = (method) => Boolean(LINKS[method]);
export const allowsStabilizing = (method, estimand) => method === 'glm' && estimand === 'ATE';

const nameOf = (variable) => variable.label || variable.name;

/** The mean and SD of some people with their weights. */
export function weightedSummary(multivariate, values, weights) {
  if (values.length < 2) return { mean: values[0] ?? NaN, sd: NaN };
  const { center, cov } = multivariate.covWt(values.map((value) => [value]), { wt: weights });
  return { mean: center[0], sd: Math.sqrt(cov[0][0]) };
}

/** A covariate that is the same for everybody, or that alone tells the groups apart, is named: the engine would only fail. */
function checkCovariates(rows, treat, covariates) {
  const oneSided = [];
  for (const variable of covariates) {
    const cells = rows.map((row) => (isAmount(variable) ? Number(row[variable.name]) : String(row[variable.name])));
    const [control, treated] = [0, 1].map((group) => new Set(cells.filter((_, i) => treat[i] === group)));
    if (new Set(cells).size < 2) throw new DesignProblem('constant', { name: nameOf(variable) });
    const [ofControl, ofTreated] = [control, treated].map((values) => limitsOf(values));
    const apart = isAmount(variable)
      ? ofControl[1] < ofTreated[0] || ofTreated[1] < ofControl[0]
      : ![...control].some((level) => treated.has(level));
    if (apart) throw new DesignProblem('apart', { name: nameOf(variable) });
    if (!isAmount(variable)) for (const level of new Set(cells)) if (control.has(level) !== treated.has(level)) oneSided.push(`${nameOf(variable)}: ${level}`);
  }
  return oneSided;
}

/**
 * @param {object} given rows, treatment (column), levels [control, treated], covariates (columns), added (pairs of column IDs:
 *   squares and products beside the covariates), settings
 *   { method: 'match', estimand, ratio, caliper } or { method: 'weight', estimand, by, link, stabilize, trim (share), trimLower }
 */
export async function propensityDesign({ rows: all, treatment, levels, covariates, added = [], settings, core }) {
  const places = usablePlaces(all, treatment, covariates);
  const rows = places.map((at) => all[at]);
  const treat = rows.map((row) => (String(row[treatment.name]) === levels[1] ? 1 : 0));
  if (!treat.includes(0) || !treat.includes(1)) throw new DesignProblem('emptyGroup', { level: levels[treat.includes(1) ? 0 : 1] });
  const oneSided = checkCovariates(rows, treat, covariates);
  const [causal, multivariate] = [await loadRStatsArea('causal'), await loadRStatsArea('multivariate')];
  const plain = covariateColumns(rows, covariates);
  const extra = addedColumns(added, covariates, plain, orderedLevels);
  const columns = { ...plain, ...Object.fromEntries(extra.map(({ key, values }) => [key, values])) };
  const matching = settings.method === 'match';
  const { estimand } = settings;
  const fit = causal.weightit(treat, columns, matching ? { method: 'glm', link: 'logit', estimand } : {
    method: settings.by, estimand,
    ...(LINKS[settings.by] ? { link: settings.link } : {}),
    ...(settings.stabilize && allowsStabilizing(settings.by, estimand) ? { stabilize: true } : {}),
  });
  if (fit.ps?.some(isCertain)) throw new DesignProblem(oneSided.length ? 'certainOneSided' : 'certain', { names: oneSided.join(', ') });

  let adjusted;
  const logits = matching ? core.qlogis(fit.ps) : null;
  if (matching) {
    const matched = await withFixedDraws('match', () => causal.match(treat, logits, { estimand, M: settings.ratio, ...(settings.caliper > 0 ? { caliper: settings.caliper } : {}) }));
    if (!matched.indexTreated.length) throw new DesignProblem('noPairs');
    adjusted = { result: matched, weights: causal.matchWeights(matched), option: { match: matched } };
  } else {
    const weights = settings.trim > 0 ? causal.trimWeights(fit, { at: 1 - settings.trim, lower: Boolean(settings.trimLower) }) : fit;
    adjusted = { result: weights, weights: weights.weights, option: { weightit: weights }, summary: causal.weightSummary(weights) };
  }
  const { weights } = adjusted;
  // The categories in the order of their column: of two, the second one is shown.
  const order = Object.fromEntries(covariates.filter((variable) => !isAmount(variable)).map((variable) => [covariateName(variable), orderedLevels(variable, columns[covariateName(variable)])]));
  const balance = causal.balTab(treat, columns, { ...adjusted.option, binary: 'std', ...(Object.keys(order).length ? { levels: order } : {}) });

  // Mean and SD, or the share of a category, of the people of a group with their weights.
  const describe = (values, group, own) => {
    const used = [...values.keys()].filter((i) => treat[i] === group && own[i] > 0);
    return weightedSummary(multivariate, used.map((i) => values[i]), used.map((i) => own[i]));
  };
  const equal = weights.map(() => 1);
  const termOf = termsOf(covariates);
  const terms = balance.rows.flatMap((key, i) => {
    const own = extra.find((column) => column.key === key);
    const term = own ?? termOf(key);
    if (!term) return [];
    const cells = columns[term.key];
    const values = own?.values ?? (term.level === null ? cells : cells.map((cell) => (cell === term.level ? 1 : 0)));
    return [{
      name: term.name, category: own?.category ?? term.level !== null,
      before: [0, 1].map((group) => describe(values, group, equal)), after: [0, 1].map((group) => describe(values, group, weights)),
      smdBefore: balance.diffUn[i], smdAfter: balance.diffAdj[i], ratioBefore: balance.vRatioUn[i], ratioAfter: balance.vRatioAdj[i],
    }];
  });

  const groups = [0, 1].map((group) => {
    const members = [...treat.keys()].filter((i) => treat[i] === group);
    const scores = fit.ps ? members.map((i) => fit.ps[i]) : [];
    const own = adjusted.summary?.[group ? 'treated' : 'control'];
    return {
      level: levels[group], n: members.length, kept: members.filter((i) => weights[i] > 0).length,
      ...(scores.length ? { scores: limitsOf(scores), below: scores.filter((score) => score < 0.1).length, above: scores.filter((score) => score > 0.9).length } : {}),
      ...(own ? { weights: { range: own.range, mean: own.mean, cv: own.coefOfVar, ess: own.ess } } : {}),
    };
  });
  const { result } = adjusted;
  return {
    fit, balance, result,
    // Plain values, kept with the record.
    design: {
      method: settings.method, estimand, levels, terms, groups, oneSided,
      places, total: all.length, missing: missingByGroup(all, treatment, levels, covariates.map((variable) => ({ variable, numeric: isAmount(variable) }))), treat, scores: fit.ps, weights,
      ...(matching ? { logits, pairs: { treated: result.indexTreated.map((at) => at - 1), control: result.indexControl.map((at) => at - 1) }, ratio: result.M, caliper: result.caliper, unmatched: result.ndrops, drawn: result.tieSizes.length }
        : { by: result.method, link: result.link, stabilized: result.stabilized, trim: settings.trim > 0 ? { share: settings.trim, lower: Boolean(settings.trimLower) } : null, converged: result.converged }),
      // The engine's warning about the sizes of the groups is said by the number of people without a partner.
      warnings: [...new Set([...fit.warnings, ...result.warnings, ...balance.warnings])].filter((text) => !text.startsWith('replace==FALSE')).map(plainText),
    },
  };
}
