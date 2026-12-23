// rStats.js genqInterval (rstats-ui metadata: tests-2.json).
export default {
  fn: 'genqInterval',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Generalized Q interval", ja: "一般化 Q 区間" },
  terms: { en: ["generalized Q", "tau squared", "heterogeneity", "confidence interval", "study weights"], ja: ["一般化Q", "タウ二乗", "異質性", "信頼区間", "研究重み"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values', v: 'values', a: 'values' }, missing: 'leaveOut', example: { data: { dataset: 'generalized-q-studies' }, columns: { y: 'y', v: 'v', a: 'a' }, values: { level: 0.95 } } }],
};
