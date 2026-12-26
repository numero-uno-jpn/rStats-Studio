// What differs between the generated analyses whose model is made of chosen columns. They all use the same field for the content
// of the model (components/fields/FormulaField.vue) and the same tables and figures of its effects (analyses/model-effects.js).
import { ratioOf } from '../analyses/glm/table.js';
import { readModel, sameModel } from '../services/model-formula.js';
import { stateFormula } from './form-state.js';

/** The scale of the effects of a fit: what modelEffects() takes. */
const mean = () => ({ line: 'mean' });
const generalized = (fit, options) => {
  const ratio = ratioOf(fit, options.offset);
  const line = options.offset ? 'against' : /binomial/.test(fit.family) && !/^negative/i.test(fit.family) ? 'probability' : 'mean';
  return { ratio, link: ratio || fit.link === 'identity' ? null : fit.link, line };
};
const hazards = () => ({ ratio: 'hazardRatio', line: 'against' });
const ordered = (link) => ({ ratio: ['logit', 'logistic'].includes(link) ? 'oddsRatio' : null, link: ['logit', 'logistic'].includes(link) ? null : link, line: 'against' });

/**
 * `additions`: what can be added to the chosen columns with a button. They are offered only where the result answers them, which
 * takes the marginal means of the fit (`scale`). `slopes`: whether a change may differ between the people measured repeatedly.
 */
const ANSWERED = {
  lm: mean, lmer: mean,
  glm: generalized, glmNb: generalized, glmer: generalized,
  polr: (_, options) => ordered(options.method ?? 'logistic'), clm: (fit) => ordered(fit.link), clmm: (fit) => ordered(fit.link),
  coxph: hazards, coxme: hazards,
};
const SLOPES = ['lmer', 'glmer'];
// Models with the same field, without buttons: the groups are what is compared (aov, manova), only a prediction is made
// (lda, naiveBayes, ppr), or the marginal means of the fit are not available.
const PLAIN = ['aov', 'manova', 'lda', 'naiveBayes', 'ppr', 'betareg', 'geeglm', 'multinom', 'rlm', 'rq', 'tobit', 'survreg'];

export function modelParts(fn) {
  if (Object.hasOwn(ANSWERED, fn)) return { additions: ['product', 'curve'], slopes: SLOPES.includes(fn), scale: ANSWERED[fn] };
  return PLAIN.includes(fn) ? { additions: [], slopes: false, scale: null } : null;
}

/** The slot of a formula with the predictors, for the field of the content of the model; null for an analysis without that field. */
export function predictorSlot(fn, overload) {
  if (!modelParts(fn) || !overload?.formula?.template) return null;
  return Object.entries(overload.formula.slots).find(([, slot]) => ['predictor', 'covariates'].includes(slot.role) && slot.multiple)?.[0] ?? null;
}

const namesIn = (model) => model.terms.map(({ name }) => name).sort().join('\n');
/**
 * Whether the formula is one the chosen columns do not tell: written by hand. With an effect or a curve added to them
 * it still has the same outcome, predictors and groups.
 */
export function isByHand(state, overload, names, dataset) {
  if (typeof state?.formula !== 'string') return false;
  const built = stateFormula({ ...state, formula: null }, overload, names, dataset);
  if (!built) return true;
  if (sameModel(state.formula, built)) return false;
  const [now, plain] = [state.formula, built].map(readModel);
  return !now || !plain || now.response !== plain.response || namesIn(now) !== namesIn(plain)
    || JSON.stringify(now.random.map(({ groups }) => groups)) !== JSON.stringify(plain.random.map(({ groups }) => groups));
}
