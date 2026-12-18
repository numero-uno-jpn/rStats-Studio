// rStats.js glmConfint (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glmConfint',
  area: 'tests',
  category: 'models',
  title: { en: "Profile confidence intervals for a GLM", ja: "一般化線形モデルのプロファイル信頼区間" },
  terms: { en: ["GLM", "profile likelihood", "confidence interval", "regression coefficients", "likelihood ratio"], ja: ["GLM", "プロファイル尤度", "信頼区間", "回帰係数", "尤度比"] },
  overloads: [{ id: 'sig-01', models: { given: ['glm'] }, example: { data: { sample: 'breast-cancer-wisconsin-diagnostic' }, models: { given: 'glm' } }],
};
