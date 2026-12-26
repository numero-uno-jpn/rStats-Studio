// rStats.js loess (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'loess',
  area: 'smoothing',
  category: 'models',
  title: { en: "Local polynomial LOESS regression", ja: "局所多項式 LOESS 回帰" },
  terms: { en: ["LOESS", "local polynomial regression", "locally weighted", "nonparametric regression", "robust smoothing"], ja: ["LOESS", "局所多項式回帰", "局所重み付き", "ノンパラメトリック回帰", "ロバスト平滑化"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'matrix', y: 'values', 'options.weights': 'values' }, columnKinds: { x: { kind: 'covariates', max: 4, missing: 'leaveOut' } }, example: { data: { sample: 'iris' }, columns: { x: ['sepal length', 'petal length'], y: 'sepal width' }, values: { 'options.span': 0.5, 'options.degree': 2, 'options.family': 'gaussian' } } }],
};
