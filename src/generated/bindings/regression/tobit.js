// rStats.js tobit (rstats-ui metadata: regression-1.json).
export default {
  fn: 'tobit',
  area: 'regression',
  category: 'models',
  title: { en: "Tobit censored regression", ja: "Tobit 打ち切り回帰" },
  terms: { en: ["Tobit regression", "censored response", "left censoring", "right censoring", "survival regression"], ja: ["Tobit回帰", "打ち切り応答", "左打ち切り", "右打ち切り", "生存回帰"] },
  fits: true,
  overloads: [{ id: 'sig-01', factorTerms: true, formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Censored outcome', ja: '目的変数 (打ち切りあり)' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.contrasts'], example: { data: { dataset: 'tobit-left-censored' }, slots: { response: 'y', predictors: ['x'] }, values: { 'options.left': 0 } } }],
};
