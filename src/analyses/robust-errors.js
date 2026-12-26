// Robust standard errors of a linear or generalized linear model: against unequal variances (HC0 to HC3) or for rows that belong
// together (clusters). The variances, tests and limits are those of rStats.js; the estimates of the model do not change.

/** The values of the setting `…Errors`; 'model' are the usual ones. */
export const ERROR_KINDS = ['model', 'HC3', 'HC2', 'HC1', 'HC0', 'cluster'];

const isBlank = (value) => value === null || value === undefined || value === '' || Number.isNaN(value);

/** The data (by formula name) without the rows that belong to no known cluster: the model leaves them out as gaps. */
export function withKnownClusters(data, clusters) {
  if (!clusters?.some(isBlank)) return data;
  return Object.fromEntries(Object.entries(data).map(([name, values]) => [name, Array.from(values, (value, i) => (isBlank(clusters[i]) ? null : value))]));
}

/** The variances of the coefficients: { vcov, df (only for few clusters of a linear model) }. */
export function robustVariance({ rs, fit, kind, clusters }) {
  if (kind !== 'cluster') return { vcov: rs.vcovHC(fit, { type: kind }) };
  const vcov = rs.vcovCL(fit, { cluster: clusters.map((value) => (isBlank(value) ? null : String(value))) });
  // Few clusters say little: the t distribution has one degree of freedom less than there are clusters.
  return { vcov, ...(fit.family ? {} : { df: clusterCount(fit, clusters) - 1 }) };
}
function clusterCount(fit, clusters) {
  const gone = new Set(fit.naAction?.omitted ?? []);
  return new Set(clusters.filter((value, i) => !isBlank(value) && !gone.has(i)).map(String)).size;
}

/**
 * { kind, count (clusters) or null, df (null: the normal distribution), tests (of rStats.js), stdError, statistic, p, lower, upper }:
 * the lists have one value per coefficient of the fit, null where it cannot be estimated. `clusters`: one for each row given
 * to the model.
 */
export function robustErrors({ rs, fit, kind, clusters, level }) {
  const count = kind === 'cluster' ? clusterCount(fit, clusters) : null;
  const given = robustVariance({ rs, fit, kind, clusters });
  const tests = rs.coeftest(fit, given);
  const limits = rs.coefci(fit, { ...given, level });
  const at = fit.coefNames.map((name) => tests.names.indexOf(name));
  const list = (values) => at.map((i) => (i < 0 ? null : values[i]));
  return { kind, count, tests, stdError: list(tests.stdError), statistic: list(tests.statistic), p: list(tests.pValue), lower: list(limits.lower), upper: list(limits.upper) };
}

/** What the table says about them. */
export function robustNote(robust, T, clusterName) {
  if (!robust) return '';
  return robust.kind === 'cluster' ? T('errorsClustered', { name: clusterName, n: robust.count }) : T('errorsRobust', { type: robust.kind });
}
