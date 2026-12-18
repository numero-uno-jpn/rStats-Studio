// rStats.js glmDfbetas (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmDfbetas',
  area: 'tests',
  category: 'models',
  title: { en: "Standardized DFBETAS for a GLM", ja: "一般化線形モデルの標準化 DFBETAS" },
  terms: { en: ["GLM", "DFBETAS", "standardized coefficient change", "influence diagnostics", "case deletion"], ja: ["GLM", "DFBETAS", "標準化係数変化", "影響診断", "ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } }],
};
