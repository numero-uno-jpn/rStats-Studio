// rStats.js multinom (rstats-ui metadata: regression-1.json).
export default {
  fn: 'multinom',
  area: 'regression',
  category: 'models',
  title: { en: "Multinomial logistic regression", ja: "多項ロジスティック回帰" },
  terms: { en: ["multinomial logistic regression", "baseline category", "nominal response", "class probabilities", "nnet"], ja: ["多項ロジスティック回帰", "基準カテゴリ", "名義応答", "クラス確率", "nnet"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', categories: true, label: { en: 'Category', ja: 'カテゴリ応答' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.contrasts'], example: { data: { sample: 'iris' }, slots: { response: 'class', predictors: ['sepal length', 'sepal width'] } } }],
};
