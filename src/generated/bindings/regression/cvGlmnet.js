// rStats.js cvGlmnet (rstats-ui metadata: regression-1.json).
export default {
  fn: 'cvGlmnet',
  area: 'regression',
  category: 'models',
  title: { en: "Cross-validation of a penalized generalized linear model", ja: "罰則付き一般化線形モデルの交差検証" },
  terms: { en: ["glmnet", "cross-validation", "elastic net", "lasso", "ridge regression", "regularization path"], ja: ["glmnet", "交差検証", "Elastic Net", "Lasso", "Ridge回帰", "正則化パス"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix', y: 'values', 'options.foldid': 'values', 'options.weights': 'values', 'options.offset': 'values' }, columnKinds: { x: { kind: 'covariates', min: 2, missing: 'leaveOut' } }, example: { data: { dataset: 'glmnet-cross-validation' }, columns: { x: ['x1', 'x2'], y: 'y', 'options.foldid': 'fold' }, levels: { y: [] } } }],
};
