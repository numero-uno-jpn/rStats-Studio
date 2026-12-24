// rStats.js metacor (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metacor', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis of correlations", ja: "相関係数のメタアナリシス" },
  terms: { en: ["meta-analysis", "correlation", "Fisher z", "sample size", "pooled correlation"], ja: ["メタアナリシス", "相関係数", "Fisherのz", "標本サイズ", "統合相関"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { cor: 'values', n: 'values', 'options.studlab': 'values' }, example: { data: { dataset: 'meta-continuous-studies' }, columns: { cor: 'correlation', n: 'n_cor' } }}],
};
