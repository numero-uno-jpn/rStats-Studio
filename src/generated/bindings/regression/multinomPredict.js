// rStats.js multinomPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'multinomPredict',
  area: 'regression',
  category: 'models',
  title: { en: "Predictions from a multinomial model", ja: "多項モデルの予測" },
  terms: { en: ["multinomial regression", "predicted classes", "class probabilities", "new data", "classification"], ja: ["多項回帰", "予測クラス", "クラス確率", "新しいデータ", "分類"] },
  overloads: [{ id: 'sig-01', models: { fit: ['multinom'] }, example: { data: { sample: 'iris' }, models: { fit: 'multinom' }, values: { 'options.type': 'probs' } } }],
};
