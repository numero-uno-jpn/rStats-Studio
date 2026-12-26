// rStats.js matchWeights (rstats-ui metadata: causal-1.json).
export default {
  fn: 'matchWeights',
  area: 'causal',
  category: 'causal',
  title: { en: "Unit weights after nearest-neighbor matching", ja: "最近傍マッチング後の単位重み" },
  terms: { en: ["matching weights", "matched pairs", "unit weights", "ATT", "causal inference"], ja: ["マッチング重み", "マッチペア", "単位重み", "ATT", "因果推論"] },
  overloads: [{ id: 'sig-01', models: { m: ['match'] }, example: { data: { dataset: 'treated-older-patients' }, models: { m: 'match' } } }],
};
