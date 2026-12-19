// rStats.js predictLoess (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'predictLoess',
  area: 'smoothing',
  category: 'models',
  title: { en: "Predictions from a LOESS model", ja: "LOESS モデルの予測" },
  terms: { en: ["LOESS", "prediction", "new data", "local regression", "standard errors"], ja: ["LOESS", "予測", "新しいデータ", "局所回帰", "標準誤差"] },
  overloads: [{ id: 'sig-01', models: { fit: ['loess'] }, columns: { newdata: 'matrix' }, example: { data: { sample: 'iris' }, models: { fit: 'loess' }, columns: { newdata: ['Sepal.Length', 'Petal.Length'] } } }],
};
