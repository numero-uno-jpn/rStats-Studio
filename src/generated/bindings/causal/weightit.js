// rStats.js weightit (rstats-ui metadata: causal-1.json).
export default {
  fn: 'weightit',
  area: 'causal',
  category: 'causal',
  title: { en: "Estimate balancing weights for a binary treatment", ja: "二値処置のバランス重み推定" },
  terms: { en: ["propensity score weighting", "inverse probability weights", "ATE", "ATT", "ATO", "entropy balancing"], ja: ["傾向スコア重み付け", "逆確率重み", "ATE", "ATT", "ATO", "エントロピー・バランシング"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { tr: 'values', covariates: 'frame' }, columnKinds: { covariates: { kind: 'predictors', min: 1 } }, example: { data: { dataset: 'causal-balance-study' }, columns: { tr: 'treatment', covariates: ['age', 'moderator', 'sex'] }, values: { 'options.method': 'glm', 'options.link': 'logit', 'options.estimand': 'ATT' } } }],
};
