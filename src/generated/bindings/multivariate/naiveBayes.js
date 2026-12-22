// rStats.js naiveBayes (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'naiveBayes',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Naive Bayes classifier", ja: "ナイーブベイズ分類器" },
  terms: { en: ["naive Bayes", "classification", "class probabilities", "categorical predictors", "Gaussian likelihood", "Laplace smoothing"], ja: ["ナイーブベイズ", "分類", "クラス確率", "カテゴリ説明変数", "正規尤度", "Laplace平滑化"] },
  fits: true,
  overloads: [{ id: 'sig-01', keepsMissing: true, formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', categories: true, label: { en: 'Class', ja: 'クラス' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, example: { data: { sample: 'iris' }, slots: { response: 'class', predictors: ['sepal.length', 'sepal.width', 'petal.length', 'petal.width'] } } }],
};
