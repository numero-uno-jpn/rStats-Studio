// rStats.js proj (rstats-ui metadata: regression-1.json).
export default {
  fn: 'proj',
  area: 'regression',
  category: 'models',
  title: { en: "Projections of a linear-model response onto model terms", ja: "線形モデルの応答の項への射影" },
  terms: { en: ["linear model", "projections", "hat matrix", "ANOVA terms", "orthogonal decomposition"], ja: ["線形モデル", "射影", "ハット行列", "分散分析項", "直交分解"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
