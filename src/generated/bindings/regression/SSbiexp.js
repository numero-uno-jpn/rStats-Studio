// rStats.js SSbiexp (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSbiexp',
  area: 'regression',
  category: 'models',
  title: { en: "Biexponential nonlinear self-start model", ja: "二重指数非線形自己開始モデル" },
  terms: { en: ["self-starting model", "biexponential", "nonlinear regression", "decay components", "nls"], ja: ["自己開始型モデル", "二重指数", "非線形回帰", "減衰成分", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { A1: 60, lrc1: -0.6931471805599453, A2: 40, lrc2: -2.302585092994046 } } }],
};
