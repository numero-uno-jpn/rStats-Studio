// rStats.js metamean (rstats-ui metadata: tests-3.json).
export default {
  fn: 'metamean', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis of single means", ja: "単一平均のメタアナリシス" },
  terms: { en: ["meta-analysis", "single mean", "raw mean", "log mean", "standard error"], ja: ["メタアナリシス", "単一平均", "生平均", "対数平均", "標準誤差"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { n: 'values', mean: 'values', sd: 'values', 'options.studlab': 'values' }, example: { data: { dataset: 'meta-continuous-studies' }, columns: { n: 'n1', mean: 'mean1', sd: 'sd1' } }}],
};
