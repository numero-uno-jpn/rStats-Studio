// rStats.js SSasymp (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSasymp',
  area: 'regression',
  category: 'models',
  title: { en: "Asymptotic nonlinear regression self-start model", ja: "漸近型非線形回帰の自己開始モデル" },
  terms: { en: ["self-starting model", "asymptotic regression", "nonlinear least squares", "exponential decay", "nls"], ja: ["自己開始型モデル", "漸近回帰", "非線形最小二乗", "指数減衰", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { Asym: 100, R0: 5, lrc: -0.916290731874155 } } }],
};
