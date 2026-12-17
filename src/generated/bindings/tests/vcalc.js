// rStats.js vcalc (rstats-ui metadata: tests-5.json).
export default {
  fn: 'vcalc',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Sampling variance-covariance matrix for dependent estimates", ja: "依存する推定値の標本分散共分散行列" },
  terms: { en: ["meta-analysis", "sampling covariance", "dependent estimates", "multilevel", "within-study correlation"], ja: ["メタアナリシス", "標本共分散", "依存推定値", "多層", "研究内相関"] },
  overloads: [{ id: 'sig-01', columns: { vi: 'values', 'options.cluster': 'values', 'options.subgroup': 'values', 'options.obs': 'values', 'options.type': 'values', 'options.time1': 'values', 'options.time2': 'values', 'options.grp1': 'values', 'options.grp2': 'values', 'options.w1': 'values', 'options.w2': 'values' }, hidden: ['options.rvars'] }],
};
