// rStats.js polrPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'polrPredict',
  area: 'regression',
  category: 'models',
  title: { en: "Predictions from an ordinal regression model", ja: "順序回帰モデルの予測" },
  terms: { en: ["ordinal regression", "predicted categories", "category probabilities", "new data", "MASS polr"], ja: ["順序回帰", "予測カテゴリ", "カテゴリ確率", "新しいデータ", "MASS polr"] },
  overloads: [{ id: 'sig-01', models: { fit: ['polr'] }, example: { data: { sample: 'student-performance' }, models: { fit: 'polr' }, values: { 'options.type': 'probs' } } }],
};
