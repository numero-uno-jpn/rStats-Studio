// rStats.js predict (rstats-ui metadata: tests-3.json).
export default {
  fn: 'predict',
  area: 'tests',
  category: 'models',
  title: { en: "Predictions from a linear model", ja: "線形モデルの予測" },
  terms: { en: ["linear model", "predictions", "new data", "standard errors", "confidence interval", "prediction interval"], ja: ["線形モデル", "予測", "新しいデータ", "標準誤差", "信頼区間", "予測区間"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lm'] }, columns: { newdata: 'matrix' } }],
};
