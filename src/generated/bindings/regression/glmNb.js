// rStats.js glmNb (rstats-ui metadata: regression-1.json).
export default {
  fn: 'glmNb',
  area: 'regression',
  category: 'models',
  title: { en: "Negative binomial regression", ja: "負の二項回帰" },
  terms: { en: ["negative binomial regression", "overdispersion", "count data", "MASS glm.nb", "theta"], ja: ["負の二項回帰", "過分散", "カウントデータ", "MASS glm.nb", "θ"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: '{response} ~ {predictors}', slots: { response: { role: 'response', label: { en: 'Count outcome', ja: '目的変数 (件数)' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values', 'options.offset': 'values' }, hidden: ['options.contrasts'], example: { data: { sample: 'student-performance' }, slots: { response: 'absences', predictors: ['age', 'studytime', 'failures'] } } }],
};
