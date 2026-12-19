// rStats.js SSfpl (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSfpl',
  area: 'regression',
  category: 'models',
  title: { en: "Four-parameter logistic self-start model", ja: "4 パラメータロジスティック自己開始モデル" },
  terms: { en: ["self-starting model", "four-parameter logistic", "dose response", "nonlinear regression", "nls"], ja: ["自己開始型モデル", "4パラメータロジスティック", "用量反応", "非線形回帰", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { A: 0, B: 100, xmid: 5, scal: 1.5 } } }],
};
