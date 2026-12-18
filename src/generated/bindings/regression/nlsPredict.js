// rStats.js nlsPredict (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nlsPredict',
  area: 'regression',
  category: 'models',
  title: { en: "Predictions from a nonlinear least-squares model", ja: "非線形最小二乗モデルの予測" },
  terms: { en: ["nonlinear regression", "prediction", "new predictor data", "fitted response", "nls"], ja: ["非線形回帰", "予測", "新しい説明変数データ", "予測応答", "nls"] },
  overloads: [{ id: 'sig-01', models: { fit: ['nls'] }, example: { data: { dataset: 'self-start-logistic' }, models: { fit: 'nls' } } }],
};
