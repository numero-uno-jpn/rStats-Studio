// rStats.js SSweibull (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSweibull',
  area: 'regression',
  category: 'models',
  title: { en: "Weibull growth self-start model", ja: "Weibull 成長自己開始モデル" },
  terms: { en: ["self-starting model", "Weibull growth", "nonlinear regression", "dose response", "nls"], ja: ["自己開始型モデル", "Weibull成長", "非線形回帰", "用量反応", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { Asym: 100, Drop: 95, lrc: -0.916290731874155, pwr: 1.2 } } }],
};
