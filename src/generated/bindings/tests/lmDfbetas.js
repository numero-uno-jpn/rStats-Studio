// rStats.js lmDfbetas (rstats-ui metadata: tests-2.json).
export default {
  fn: 'lmDfbetas',
  area: 'tests',
  category: 'models',
  title: { en: "Standardized DFBETAS for a linear model", ja: "線形モデルの標準化 DFBETAS" },
  terms: { en: ["linear model","DFBETAS","standardized coefficient change","influence diagnostics","case deletion"], ja: ["線形モデル","DFBETAS","標準化係数変化","影響診断","ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, example: { data: { sample: 'palmer-penguins' }, models: { fit: 'lm' } } }],
};
