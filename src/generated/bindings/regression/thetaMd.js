// rStats.js thetaMd (rstats-ui metadata: regression-1.json).
export default {
  fn: 'thetaMd',
  area: 'regression',
  category: 'models',
  title: { en: "Deviance-based negative-binomial dispersion estimate", ja: "逸脱度に基づく負の二項分散推定" },
  terms: { en: ["negative binomial", "dispersion parameter", "theta", "deviance", "MASS theta.md"], ja: ["負の二項", "分散パラメータ", "θ", "逸脱度", "MASS theta.md"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Use a fitted GLM', ja: 'GLM の当てはめ結果を使う' }, models: { fit: ['glm'] }, example: { data: { dataset: 'back-pain-patients' }, models: { fit: { fn: 'glm', slots: { response: 'sick_days', predictors: ['age', 'treatment'] }, levels: {}, values: { 'options.family': 'poisson' } } } } },
    { id: 'sig-02', label: { en: 'Use counts and fitted means', ja: '度数と当てはめ平均を使う' }, columns: { y: 'values', mu: 'values', 'options.weights': 'values' }, example: { data: { dataset: 'negative-binomial-theta' }, columns: { y: 'y', mu: 'mu' }, values: { dfr: 7 } } },
  ],
};
