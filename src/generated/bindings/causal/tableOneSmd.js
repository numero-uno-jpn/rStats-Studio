// rStats.js tableOneSmd (rstats-ui metadata: causal-1.json).
export default {
  fn: 'tableOneSmd',
  area: 'causal',
  category: 'causal',
  title: { en: "Standardized mean difference between two groups", ja: "2群間の標準化平均差" },
  terms: { en: ["standardized mean difference", "SMD", "covariate balance", "binary treatment", "TableOne"], ja: ["標準化平均差", "SMD", "共変量バランス", "二値処置", "TableOne"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', group: 'values' }, example: { data: { dataset: 'causal-balance-study' }, columns: { x: 'age', group: 'treatment' }, levels: { group: [0, 1] } } }],
};
