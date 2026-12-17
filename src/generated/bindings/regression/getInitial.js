// rStats.js getInitial (rstats-ui metadata: regression-1.json).
export default {
  fn: 'getInitial',
  area: 'regression',
  category: 'models',
  title: { en: "Initial values for a self-starting nonlinear model", ja: "自己開始型非線形モデルの初期値" },
  terms: { en: ["self-starting model", "nonlinear regression", "initial values", "least squares", "nls"], ja: ["自己開始型モデル", "非線形回帰", "初期値", "最小二乗", "nls"] },
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Outcome', ja: '応答' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } } }],
};
