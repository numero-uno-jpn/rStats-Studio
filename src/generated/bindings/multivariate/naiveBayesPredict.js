// rStats.js naiveBayesPredict (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'naiveBayesPredict',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Predictions from a Naive Bayes classifier", ja: "ナイーブベイズ分類器の予測" },
  terms: { en: ["naive Bayes", "classification", "predicted class", "posterior probability", "new observations"], ja: ["ナイーブベイズ", "分類", "予測クラス", "事後確率", "新しい観測"] },
  overloads: [{ id: 'sig-02', models: { fit: ['naiveBayes'] }, columns: { newdata: 'matrix' }, columnKinds: { newdata: { kind: 'columns', order: 'model' } }, example: { data: { sample: 'iris' }, models: { fit: 'naiveBayes' }, columns: { newdata: ['sepal length', 'sepal width', 'petal length', 'petal width'] } } }],
};
