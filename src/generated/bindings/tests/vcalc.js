// rStats.js vcalc (rstats-ui metadata: tests-5.json).
export default {
  fn: 'vcalc', area: 'tests', category: 'meta-analysis',
  title: { en: "Sampling variance-covariance matrix for dependent estimates", ja: "依存する推定値の標本分散共分散行列" },
  terms: { en: ["meta-analysis", "sampling covariance", "dependent estimates", "multilevel", "within-study correlation"], ja: ["メタアナリシス", "標本共分散", "依存推定値", "多層", "研究内相関"] },
  overloads: [{ id: 'sig-01', columns: { vi: 'values', 'options.cluster': 'values', 'options.obs': 'values' }, example: { data: { dataset: 'generalized-q-studies' }, columns: { vi: 'vi', 'options.cluster': 'cluster', 'options.obs': 'study_id' }, values: { 'options.rho': 0.5 } }}],
};
