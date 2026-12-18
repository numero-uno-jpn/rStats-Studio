// rStats.js glmHatvalues (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmHatvalues',
  area: 'tests',
  category: 'models',
  title: { en: "Hat values for a GLM", ja: "一般化線形モデルのハット値" },
  terms: { en: ["GLM", "hat values", "leverage", "influence diagnostics", "model matrix"], ja: ["GLM", "ハット値", "てこ比", "影響診断", "モデル行列"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fit: 'glm' } } }],
};
