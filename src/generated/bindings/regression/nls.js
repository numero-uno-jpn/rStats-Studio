// rStats.js nls (rstats-ui metadata: regression-1.json).
export default {
  fn: 'nls',
  area: 'regression',
  category: 'models',
  title: { en: "Nonlinear least-squares regression", ja: "非線形最小二乗回帰" },
  terms: { en: ["nonlinear regression", "least squares", "self-starting model", "Gauss Newton", "Port algorithm"], ja: ["非線形回帰", "最小二乗", "自己開始型モデル", "Gauss–Newton", "Portアルゴリズム"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '応答' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.start'] }],
};
