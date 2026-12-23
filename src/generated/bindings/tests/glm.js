// rStats.js glm (rstats-ui metadata: tests-2.json).
export default {
  fn: 'glm',
  area: 'tests',
  category: 'models',
  title: { en: "Generalized linear model (all options)", ja: "一般化線形モデル (全オプション)" },
  terms: { en: ["GLM", "generalized linear regression", "logistic regression", "Poisson regression", "binomial", "link function"], ja: ["一般化線形モデル", "GLM", "ロジスティック回帰", "ポアソン回帰", "二項回帰", "リンク関数"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '目的変数' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values', 'options.offset': 'values' }, hidden: ['options.contrasts', 'options.link'], example: { data: { dataset: 'mediation-regression-demo' }, slots: { response: 'flipper_length_mm', predictors: ['bill_length_mm', 'bill_depth_mm'] }, levels: { flipper_length_mm: [], bill_length_mm: [], bill_depth_mm: [] }, values: { 'options.family': 'gaussian' } } }],
};
