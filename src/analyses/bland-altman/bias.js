// What stands beside the limits of agreement: whether one method reads higher (a fixed bias), whether that changes with the size
// of the value (a proportional bias), whether the differences are normal, and the limits without that assumption.
import { limitsOf } from '../../services/limits.js';
import { signedTests } from '../../services/signed-tests.js';

const LIMITS = [0.025, 0.5, 0.975];

/** `fit`: the result of blandAltman(). Null where the differences do not vary. */
export function agreementBias(fit, { core, tests }) {
  const { diffs, means, n, confLevel } = fit;
  const spread = core.sd(diffs);
  if (!(spread > 1e-12 * limitsOf(diffs.map(Math.abs), means.map(Math.abs))[1])) return null;
  const t = core.tTest(diffs, { mu: 0 });
  const signed = signedTests({ first: diffs }, tests);
  const line = n > 2 && core.sd(means) > 0 ? core.lm('d ~ m', { d: diffs, m: means }) : null;
  const slope = line && Object.fromEntries(Object.entries(line.coefTable).map(([key, values]) => [key, values[1]]));
  const limits = slope && confLevel > 0 && confLevel < 1 ? tests.confint(line, { level: confLevel }) : null;
  const shapiro = n >= 3 && n <= 5000 ? tests.shapiroTest(diffs) : null;
  const [lower, median, upper] = core.quantile(diffs, LIMITS);
  return {
    n, unit: spread,
    fixed: { statistic: t.statistic, df: t.parameter, p: t.pValue }, ranks: signed.wilcoxon,
    slope: slope && Number.isFinite(slope.pValue) ? { estimate: slope.estimate, interval: limits && [limits.lower[1], limits.upper[1]], statistic: slope.tValue, df: line.dfResidual, p: slope.pValue } : null,
    normal: shapiro && { statistic: shapiro.statistic, p: shapiro.pValue },
    percentiles: { lower, median, upper },
  };
}
