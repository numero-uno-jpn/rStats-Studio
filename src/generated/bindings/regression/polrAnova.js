// rStats.js polrAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'polrAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Likelihood-ratio tests between ordinal regression models", ja: "順序回帰モデル間の尤度比検定" },
  terms: { en: ["ordinal regression", "likelihood ratio", "nested models", "model comparison", "MASS polr"], ja: ["順序回帰", "尤度比", "入れ子モデル", "モデル比較", "MASS polr"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['polr'], multiple: true } }, example: { data: { dataset: 'back-pain-patients' }, models: { fits: [{ fn: 'polr', slots: { response: 'pain', predictors: ['age'] }, values: {} }, { fn: 'polr', slots: { response: 'pain', predictors: ['age', 'treatment'] }, values: {} }] } } }],
};
