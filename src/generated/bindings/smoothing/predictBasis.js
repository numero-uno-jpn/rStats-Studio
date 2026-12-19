// rStats.js predictBasis (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'predictBasis',
  area: 'smoothing',
  category: 'models',
  title: { en: "Evaluate a fitted spline basis at new predictor values", ja: "新しい説明変数値でのスプライン基底評価" },
  terms: { en: ["spline basis", "prediction", "new predictor values", "B-spline", "natural spline"], ja: ["スプライン基底", "予測", "新しい説明変数値", "Bスプライン", "自然スプライン"] },
  overloads: [{ id: 'sig-01', models: { fit: ['bs', 'ns'] }, columns: { newx: 'values' }, example: { data: { dataset: 'self-start-logistic' }, models: { fit: 'bs' }, columns: { newx: 'dose' } } }],
};
