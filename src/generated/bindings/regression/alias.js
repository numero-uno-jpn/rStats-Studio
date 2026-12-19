// rStats.js alias (rstats-ui metadata: regression-1.json).
export default {
  fn: 'alias', area: 'regression', category: 'models',
  title: { en: "Aliasing in a linear model", ja: "線形モデルのエイリアス" },
  terms: { en: ["linear model", "aliasing", "linear dependencies", "collinearity", "coefficient correlations"], ja: ["線形モデル", "エイリアス", "線形従属", "共線性", "係数相関"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' }, values: { 'options.complete': true, 'options.partial': true } }}],
};
