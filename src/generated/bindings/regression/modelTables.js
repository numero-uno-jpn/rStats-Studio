// rStats.js modelTables (rstats-ui metadata: regression-1.json).
export default {
  fn: 'modelTables',
  area: 'regression',
  category: 'models',
  title: { en: "Factor-term tables from a linear-model fit", ja: "線形モデルの因子項の表" },
  terms: { en: ["model tables", "factor effects", "factor means", "ANOVA", "balanced design"], ja: ["モデル表", "因子効果", "因子平均", "分散分析", "均衡デザイン"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' }, values: { 'options.type': 'effects', 'options.cterms': ['species'] } } }],
};
