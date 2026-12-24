// rStats.js ldaPredict (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'ldaPredict',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Predictions from a linear discriminant model", ja: "線形判別モデルの予測" },
  terms: { en: ["LDA", "classification", "predicted classes", "posterior probabilities", "discriminant scores"], ja: ["LDA", "分類", "予測クラス", "事後確率", "判別スコア"] },
  overloads: [{ id: 'sig-01', hidden: ['options.method'], models: { fit: ['lda'] }, example: { data: { sample: 'iris' }, models: { fit: 'lda' }, values: { 'options.dimen': 2 } } }],
};
