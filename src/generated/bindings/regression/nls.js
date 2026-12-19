// rStats.js nls (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nls',
  area: 'regression',
  category: 'models',
  title: { en: "Nonlinear least-squares regression", ja: "非線形最小二乗回帰" },
  terms: { en: ["nonlinear regression", "least squares", "self-starting model", "Gauss Newton", "Port algorithm"], ja: ["非線形回帰", "最小二乗", "自己開始型モデル", "Gauss–Newton", "Portアルゴリズム"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula' }, columns: { 'options.weights': 'values' }, example: { data: { dataset: 'self-start-logistic' }, values: { formula: 'response ~ SSlogis(dose, Asym, xmid, scal)' } } }],
};
