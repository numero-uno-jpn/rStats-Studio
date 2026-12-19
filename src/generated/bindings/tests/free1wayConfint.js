// rStats.js free1wayConfint (rstats-ui metadata: tests-2.json).
export default {
  fn: 'free1wayConfint',
  area: 'tests',
  category: 'compare',
  title: { en: "Confidence intervals for a semiparametric one-way model", ja: "セミパラメトリック一元配置モデルの信頼区間" },
  terms: { en: ["free1way", "confidence interval", "group effects", "shift", "AUC", "overlap"], ja: ["free1way", "信頼区間", "群効果", "シフト", "AUC", "重なり"] },
  overloads: [{ id: 'sig-01', models: { fit: ['free1way'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'free1way' } } }],
};
