// rStats.js genqInterval (rstats-ui metadata: tests-2.json).
export default {
  fn: 'genqInterval',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Generalized Q interval", ja: "一般化 Q 区間" },
  terms: { en: ["generalized Q", "tau squared", "heterogeneity", "confidence interval", "study weights"], ja: ["一般化Q", "タウ二乗", "異質性", "信頼区間", "研究重み"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values', v: 'values', a: 'values' }, example: { values: { y: [0.12, 0.24, 0.05, -0.08, 0.31], v: [0.02, 0.03, 0.025, 0.04, 0.035], a: [50, 33.3333333333, 40, 25, 28.5714285714], level: 0.95 } } }],
};
