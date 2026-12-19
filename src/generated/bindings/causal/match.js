// rStats.js match (rstats-ui metadata: causal-1.json).
export default {
  fn: 'match',
  area: 'causal',
  category: 'causal',
  title: { en: "Nearest-neighbor matching for a binary treatment", ja: "二値処置の最近傍マッチング" },
  terms: { en: ["propensity score matching", "nearest neighbor", "ATT", "ATE", "caliper", "causal inference"], ja: ["傾向スコアマッチング", "最近傍", "ATT", "ATE", "キャリパー", "因果推論"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { tr: 'values', x: 'values' }, example: { data: { dataset: 'causal-balance-study' }, columns: { tr: 'treatment', x: 'logit_ps' }, values: { 'options.estimand': 'ATT', 'options.M': 1, 'options.caliper': 0.2 }, levels: { tr: [0, 1] } } }],
};
