// rStats.js multinomAnova (rstats-ui metadata: regression-1.json).
export default {
  fn: 'multinomAnova',
  area: 'regression',
  category: 'models',
  title: { en: "Likelihood-ratio tests between multinomial models", ja: "多項モデル間の尤度比検定" },
  terms: { en: ["multinomial regression", "likelihood ratio", "nested models", "model comparison", "nnet"], ja: ["多項回帰", "尤度比", "入れ子モデル", "モデル比較", "nnet"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['multinom'], multiple: true } }, example: { data: { dataset: 'relapse-follow-up' }, models: { fits: [{ fn: 'multinom', slots: { response: 'first_event', predictors: ['stage'] } }, { fn: 'multinom', slots: { response: 'first_event', predictors: ['stage', 'treatment'] } }] } } }],
};
