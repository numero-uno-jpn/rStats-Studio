// rStats.js omega (rstats-ui metadata: tests-3.json).
export default {
  fn: 'omega',
  area: 'tests',
  category: 'multivariate',
  title: { en: "McDonald's omega reliability coefficients", ja: "McDonald の ω 信頼性係数" },
  terms: { en: ["McDonald omega", "reliability", "factor analysis", "hierarchical omega", "total omega", "Schmid Leiman"], ja: ["McDonaldのω", "信頼性", "因子分析", "階層的ω", "総合ω", "Schmid–Leiman"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'items', min: 2 } }  , example: { data: { sample: 'student-performance' }, columns: { x: ['G1', 'G2', 'G3'] }, values: { 'options.nfactors': 1 } }}],
};
