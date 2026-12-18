// rStats.js glmAnova (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmAnova',
  area: 'tests',
  category: 'models',
  title: { en: "Analysis of deviance for generalized linear models", ja: "一般化線形モデルの逸脱度分析" },
  terms: { en: ["GLM", "analysis of deviance", "model comparison", "likelihood ratio test", "nested models"], ja: ["GLM", "逸脱度分析", "モデル比較", "尤度比検定", "入れ子モデル"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['glm'], multiple: true } }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { fits: ['glm'] } } }],
};
