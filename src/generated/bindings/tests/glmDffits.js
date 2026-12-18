// rStats.js glmDffits (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmDffits',
  area: 'tests',
  category: 'models',
  title: { en: "DFFITS for a GLM", ja: "一般化線形モデルの DFFITS" },
  terms: { en: ["GLM", "DFFITS", "influence diagnostics", "fitted values", "case deletion"], ja: ["GLM", "DFFITS", "影響診断", "予測値", "ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } } }],
};
