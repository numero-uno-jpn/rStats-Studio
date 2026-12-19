// rStats.js SSgompertz (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSgompertz',
  area: 'regression',
  category: 'models',
  title: { en: "Gompertz nonlinear self-start model", ja: "Gompertz 非線形自己開始モデル" },
  terms: { en: ["self-starting model", "Gompertz curve", "growth model", "nonlinear regression", "nls"], ja: ["自己開始型モデル", "Gompertz曲線", "成長モデル", "非線形回帰", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { Asym: 100, b2: 5, b3: 0.5 } } }],
};
