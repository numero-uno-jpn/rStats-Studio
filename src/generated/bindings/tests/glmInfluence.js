// rStats.js glmInfluence (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmInfluence',
  area: 'tests',
  category: 'models',
  title: { en: "Influence diagnostics for a GLM", ja: "一般化線形モデルの影響診断量" },
  terms: { en: ["GLM", "influence diagnostics", "leverage", "DFBETA", "case deletion"], ja: ["GLM", "影響診断", "てこ比", "DFBETA", "ケース削除"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } } }],
};
