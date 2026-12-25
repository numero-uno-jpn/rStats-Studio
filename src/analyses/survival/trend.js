/**
 * The log-rank test for trend over the groups in their order: the scores 1, 2, 3 … against the observed minus the expected events
 * of survdiff(), with its variance matrix. `levels`: the groups in their order. Null for fewer than three groups with rows.
 */
export function survivalTrend(comparison, levels, { pchisq }) {
  const names = comparison.groups.map((name) => name.replace(/^group=/, ''));
  const order = levels.map(String).filter((level) => names.includes(level));
  if (order.length < 3) return null;
  const scores = names.map((name) => order.indexOf(name) + 1);
  const observed = scores.reduce((sum, score, i) => sum + score * (comparison.obs[i] - comparison.exp[i]), 0);
  const variance = scores.reduce((sum, score, i) => sum + scores.reduce((part, other, j) => part + score * other * comparison.var[i][j], 0), 0);
  if (!(variance > 0)) return null;
  const statistic = observed ** 2 / variance;
  return { statistic, df: 1, p: pchisq(statistic, 1, { lowerTail: false }), order };
}
