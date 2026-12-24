// rStats.js balTab (rstats-ui metadata: causal-1.json).
export default {
  fn: 'balTab',
  area: 'causal',
  category: 'causal',
  title: { en: "Covariate balance before and after matching or weighting", ja: "マッチング・重み付け前後の共変量バランス" },
  terms: { en: ["covariate balance", "standardized mean difference", "variance ratio", "matching", "propensity score weights"], ja: ["共変量バランス", "標準化平均差", "分散比", "マッチング", "傾向スコア重み"] },
  overloads: [{ id: 'sig-01', columns: { tr: 'values', covariates: 'frame', 'options.weights': 'values' }, columnKinds: { covariates: { kind: 'predictors', min: 1 } }, models: { 'options.match': ['match'], 'options.weightit': ['weightit'] }, example: { data: { dataset: 'causal-balance-study' }, columns: { tr: 'treatment', covariates: ['age', 'moderator', 'sex'] }, models: { 'options.weightit': 'weightit' } } }],
};
