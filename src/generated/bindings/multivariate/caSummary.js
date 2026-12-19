// rStats.js caSummary (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'caSummary',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Summary of correspondence analysis", ja: "対応分析の要約" },
  terms: { en: ["correspondence analysis", "eigenvalues", "row contributions", "column contributions", "inertia"], ja: ["対応分析", "固有値", "行寄与", "列寄与", "慣性"] },
  overloads: [{ id: 'sig-01', models: { result: ['ca'] }, example: { data: { dataset: 'independent-proportion-table' }, models: { result: 'ca' } } }],
};
