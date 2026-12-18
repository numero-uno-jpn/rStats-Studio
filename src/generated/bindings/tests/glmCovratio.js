// rStats.js glmCovratio (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmCovratio',
  area: 'tests',
  category: 'models',
  title: { en: "COVRATIO for a GLM", ja: "一般化線形モデルの COVRATIO" },
  terms: { en: ["GLM", "COVRATIO", "influence diagnostics", "case deletion", "regression diagnostics"], ja: ["GLM", "COVRATIO", "影響診断", "ケース削除", "回帰診断"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } }],
};
