// rStats.js lda (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'lda',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Linear discriminant analysis", ja: "線形判別分析" },
  terms: { en: ["linear discriminant analysis", "LDA", "classification", "discriminant functions", "class separation"], ja: ["線形判別分析", "LDA", "分類", "判別関数", "クラス分離"] },
  fits: true,
  overloads: [{ id: 'sig-03', hidden: ['options.method', 'options.CV', 'options.xNames'], formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Class', ja: 'クラス' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, example: { data: { sample: 'iris' }, slots: { response: 'class', predictors: ['sepal length', 'sepal width', 'petal length', 'petal width'] } } }],
};
