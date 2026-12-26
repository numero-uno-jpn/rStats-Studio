// rStats.js cvLm (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'cvLm',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Cross-validation and information criteria for a linear model", ja: "線形モデルの交差検証と情報量規準" },
  terms: { en: ["cross-validation", "PRESS", "AICc", "BIC", "linear model", "forecast CV"], ja: ["交差検証", "PRESS", "AICc", "BIC", "線形モデル", "forecast CV"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix', y0: 'values' }, columnKinds: { x: { kind: 'covariates' } }, example: { data: { sample: 'iris' }, columns: { x: ['sepal length', 'sepal width', 'petal length'], y0: 'petal width' } } }],
};
