// rStats.js weightSummary (rstats-ui metadata: causal-1.json).
export default {
  fn: 'weightSummary',
  area: 'causal',
  category: 'causal',
  title: { en: "Summary of balancing weights", ja: "バランス重みの要約" },
  terms: { en: ["weight summary", "effective sample size", "Kish ESS", "coefficient of variation", "weight distribution"], ja: ["重み要約", "有効標本サイズ", "Kish ESS", "変動係数", "重み分布"] },
  overloads: [{ id: 'sig-01', models: { w: ['weightit', 'trimWeights'] }, example: { data: { dataset: 'causal-balance-study' }, models: { w: 'weightit' } } }],
};
