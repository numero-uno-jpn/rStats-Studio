// rStats.js omega (rstats-ui metadata: tests-3.json).
export default {
  fn: 'omega',
  area: 'tests',
  category: 'multivariate',
  title: { en: "McDonald's omega reliability coefficients", ja: "McDonald の ω 信頼性係数" },
  terms: { en: ["McDonald omega", "reliability", "factor analysis", "hierarchical omega", "total omega", "Schmid Leiman"], ja: ["McDonaldのω", "信頼性", "因子分析", "階層的ω", "総合ω", "Schmid–Leiman"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }  , example: { data: { dataset: 'rater-agreement' }, columns: { x: ['rater_a', 'rater_b', 'rater_c'] }, values: { 'options.nfactors': 1 } }}],
};
