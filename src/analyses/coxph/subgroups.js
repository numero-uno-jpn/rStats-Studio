// The subgroups of a Cox regression (../subgroups.js): hazard ratios with the limits of the model.
import { modelSubgroups } from '../subgroups.js';

/** input: that of modelSubgroups without `model`, and { api, options (of the model, with confLevel and weights) }. */
export function coxSubgroups({ api, options, ...input }) {
  return modelSubgroups({
    ...input,
    model: {
      first: 0, namesOf: (fit) => fit.coefNames, robust: (fit) => fit.usedRobust,
      fit: (formula, data, levels, places) => api.tests.coxph(formula, data, { ...options, ...(options.weights && places ? { weights: places.map((at) => options.weights[at]) } : {}), levels }),
      lineOf(fit, estimated) {
        // Without an event in one of the compared categories the estimate runs away to 0 or infinity.
        const known = estimated && fit.nevent > 0 && Number.isFinite(fit.coefficients[0]) && Number.isFinite(fit.upper[0]) && fit.lower[0] > 0;
        return { n: fit.n, events: fit.nevent, ...(known ? { ratio: Math.exp(fit.coefficients[0]), lower: fit.lower[0], upper: fit.upper[0], stdError: Math.log(fit.upper[0] / fit.lower[0]) / (2 * api.core.qnorm((1 + options.confLevel) / 2)) } : {}) };
      },
      compare(small, large) {
        const statistic = Math.max(0, 2 * (large.loglik.at(-1) - small.loglik.at(-1)));
        const df = large.logtest.df - small.logtest.df;
        return df > 0 && large.n === small.n ? { statistic, df, p: api.core.pchisq(statistic, df, { lowerTail: false }) } : null;
      },
    },
  });
}
