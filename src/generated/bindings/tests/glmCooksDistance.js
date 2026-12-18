// rStats.js glmCooksDistance (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmCooksDistance',
  area: 'tests',
  category: 'models',
  title: { en: "Cook's distances for a GLM", ja: "一般化線形モデルの Cook 距離" },
  terms: { en: ["GLM", "Cook's distance", "influence diagnostics", "outliers", "case influence"], ja: ["GLM", "Cook距離", "影響診断", "外れ値", "ケース影響"] },
  overloads: [{ id: 'sig-01', models: { given: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { given: 'glm' } }],
};
