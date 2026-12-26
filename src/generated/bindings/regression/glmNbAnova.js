// rStats.js glmNbAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'glmNbAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Likelihood-ratio tests between negative binomial models", ja: "負の二項モデル間の尤度比検定" },
  terms: { en: ["negative binomial", "likelihood ratio test", "nested models", "theta estimation", "MASS"], ja: ["負の二項", "尤度比検定", "入れ子モデル", "θ推定", "MASS"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['glmNb'], multiple: true } }, example: { data: { dataset: 'back-pain-patients' }, models: { fits: [{ fn: 'glmNb', slots: { response: 'sick_days', predictors: ['age'] } }, { fn: 'glmNb', slots: { response: 'sick_days', predictors: ['age', 'treatment'] } }] } } }],
};
