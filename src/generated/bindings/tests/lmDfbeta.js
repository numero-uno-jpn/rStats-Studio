// rStats.js lmDfbeta (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmDfbeta',
  area: 'tests',
  category: 'models',
  title: { en: "DFBETA for a linear model", ja: "線形モデルの DFBETA" },
  terms: { en: ["linear model","DFBETA","coefficient change","influence diagnostics","case deletion"], ja: ["線形モデル","DFBETA","係数変化","影響診断","ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
