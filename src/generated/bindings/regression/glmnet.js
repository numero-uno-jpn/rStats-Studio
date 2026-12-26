// rStats.js glmnet (rstats-ui metadata: regression-1.json).
export default {
  fn: 'glmnet',
  area: 'regression',
  category: 'models',
  title: { en: "Penalized generalized linear model path", ja: "罰則付き一般化線形モデルのパス" },
  terms: { en: ["glmnet", "lasso", "ridge regression", "elastic net", "regularization", "cross-validation"], ja: ["glmnet", "Lasso", "Ridge回帰", "Elastic Net", "正則化", "交差検証"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix', y: 'values' }, columnKinds: { x: { kind: 'covariates', min: 2, missing: 'leaveOut' } }, example: { data: { sample: 'iris' }, columns: { x: ['sepal length', 'sepal width', 'petal width'], y: 'petal length' } } }],
};
