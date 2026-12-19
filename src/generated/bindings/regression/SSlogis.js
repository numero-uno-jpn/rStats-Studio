// rStats.js SSlogis (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSlogis',
  area: 'regression',
  category: 'models',
  title: { en: "Logistic nonlinear self-start model", ja: "ロジスティック非線形自己開始モデル" },
  terms: { en: ["self-starting model", "logistic curve", "sigmoid", "nonlinear regression", "nls"], ja: ["自己開始型モデル", "ロジスティック曲線", "シグモイド", "非線形回帰", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { Asym: 100, xmid: 5, scal: 1.5 } } }],
};
