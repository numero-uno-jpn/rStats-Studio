// rStats.js glmInfluenceMeasures (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmInfluenceMeasures',
  area: 'tests',
  category: 'models',
  title: { en: "Influence measures for a GLM", ja: "一般化線形モデルの影響指標" },
  terms: { en: ["GLM", "influence measures", "influence diagnostics", "outliers", "case deletion"], ja: ["GLM", "影響指標", "影響診断", "外れ値", "ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } } }],
};
