// The subgroups of a generalized linear model (../subgroups.js): odds, rate or risk ratios with their likelihood intervals.
import { modelSubgroups } from '../subgroups.js';
import { robustErrors } from '../robust-errors.js';

/** Families whose deviance is a likelihood ratio by itself: the others have a dispersion to be estimated. */
const hasTest = (family) => /^(binomial|poisson|negative)/i.test(family);

/** input: that of modelSubgroups without `model`, and { api, options (of the model), level, test (of the limits), errors (robust-errors.js), cluster (its formula name), grouped (rows of events and totals) }. */
export function glmSubgroups({ api, options, level, test, errors = 'model', cluster = null, grouped = false, ...input }) {
  const { core, tests } = api;
  const compared = new WeakMap(); // the compared column in the rows each model used
  const clusters = new WeakMap(); // and the clusters of the rows given to it
  return modelSubgroups({
    ...input,
    beside: [options.weights, options.offset, cluster].filter(Boolean),
    model: {
      first: 1, namesOf: (fit) => fit.coefNames, robust: () => errors !== 'model',
      fit(formula, data, levels) {
        const fit = core.glm(formula, data, { ...options, levels });
        compared.set(fit, data[input.exposure.alias].filter((_, i) => !fit.naAction?.omitted?.includes(i)).filter((_, i) => fit.usedRows?.[i] !== false).map(String));
        if (cluster) clusters.set(fit, data[cluster]);
        return fit;
      },
      lineOf(fit, estimated) {
        const binary = grouped || fit.y.every((value) => value === 0 || value === 1);
        const counted = grouped
          ? { n: fit.priorWeights.reduce((sum, size) => sum + size, 0), events: Math.round(fit.y.reduce((sum, share, i) => sum + share * fit.priorWeights[i], 0)) }
          : { n: fit.dataUsage?.nUsed ?? fit.y.length, ...(binary ? { events: fit.y.filter((value) => value === 1).length } : {}) };
        const [estimate, x] = [fit.coefficients[1], compared.get(fit)];
        // Where one of two compared groups has no event, or nothing else, the estimate runs away to 0 or infinity.
        const kinds = [...new Set(x)];
        const apart = kinds.length === 2 && kinds.some((kind) => {
          const own = fit.y.filter((_, i) => x[i] === kind);
          return own.every((value) => value === 0) || (binary && own.every((value) => value === 1));
        });
        if (!estimated || apart || fit.converged === false || !Number.isFinite(estimate)) return counted;
        if (errors !== 'model') {
          let robust;
          try { robust = robustErrors({ rs: core, fit, kind: errors, clusters: clusters.get(fit), level }); } catch { return counted; }
          return Number.isFinite(robust.lower[1]) ? { ...counted, ratio: Math.exp(estimate), lower: Math.exp(robust.lower[1]), upper: Math.exp(robust.upper[1]), stdError: robust.stdError[1] } : counted;
        }
        let limits;
        try { limits = tests.glmConfint(fit, { parm: [1], level, test }); } catch { return counted; }
        const [lower, upper] = [limits.lower[0], limits.upper[0]];
        if (!Number.isFinite(lower) || !Number.isFinite(upper)) return counted;
        return { ...counted, ratio: Math.exp(estimate), lower: Math.exp(lower), upper: Math.exp(upper), stdError: core.glmSummary(fit).stdError[1] };
      },
      compare(small, large) {
        const df = small.dfResidual - large.dfResidual;
        if (!hasTest(large.family) || !(df > 0) || small.y.length !== large.y.length) return null;
        const statistic = Math.max(0, small.deviance - large.deviance);
        return { statistic, df, p: core.pchisq(statistic, df, { lowerTail: false }) };
      },
    },
  });
}
