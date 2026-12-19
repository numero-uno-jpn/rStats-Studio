// rStats.js trimWeights (rstats-ui metadata: causal-1.json).
export default {
  fn: 'trimWeights',
  area: 'causal',
  category: 'causal',
  title: { en: "Trim extreme balancing weights", ja: "極端なバランス重みのトリミング" },
  terms: { en: ["weight trimming", "winsorization", "propensity score weights", "extreme weights", "causal inference"], ja: ["重みトリミング", "ウィンザー化", "傾向スコア重み", "極端な重み", "因果推論"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { w: ['weightit'] }, example: { data: { dataset: 'causal-balance-study' }, models: { w: 'weightit' }, values: { 'options.at': 0.95, 'options.lower': true } } }],
};
