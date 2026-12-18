// rStats.js glmPredict (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmPredict',
  area: 'tests',
  category: 'models',
  title: { en: "Predictions from a generalized linear model", ja: "一般化線形モデルの予測" },
  terms: { en: ["GLM", "predictions", "standard errors", "new data", "link scale", "response scale"], ja: ["GLM", "予測", "標準誤差", "新しいデータ", "リンク尺度", "応答尺度"] },
  overloads: [{ id: 'sig-01', models: { given: ['glm'] }, hidden: ['options.newdata'], example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { given: 'glm' }, values: { 'options.type': 'response' } } }],
};
