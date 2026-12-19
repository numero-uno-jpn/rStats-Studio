// rStats.js free1waySummary (rstats-ui metadata: tests-2.json).
export default {
  fn: 'free1waySummary',
  area: 'tests',
  category: 'compare',
  title: { en: "Semiparametric one-way model summary", ja: "セミパラメトリック一元配置モデルの要約" },
  terms: { en: ["free1way", "model summary", "group effects", "Wald test", "likelihood ratio", "permutation test"], ja: ["free1way", "モデル要約", "群効果", "Wald検定", "尤度比検定", "置換検定"] },
  overloads: [{ id: 'sig-01', models: { fit: ['free1way'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'free1way' } } }],
};
