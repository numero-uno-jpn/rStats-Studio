// rStats.js SSasympOff (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSasympOff',
  area: 'regression',
  category: 'models',
  title: { en: "Offset asymptotic nonlinear self-start model", ja: "オフセット付き漸近非線形自己開始モデル" },
  terms: { en: ["self-starting model", "offset asymptote", "nonlinear regression", "exponential decay", "nls"], ja: ["自己開始型モデル", "オフセット漸近", "非線形回帰", "指数減衰", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { Asym: 100, lrc: -0.916290731874155, c0: 0 } } }],
};
