// rStats.js kappa2 (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kappa2',
  area: 'tests',
  category: 'relationships',
  title: { en: "Cohen's kappa for two raters", ja: "2 評価者の Cohen の κ" },
  terms: { en: ["Cohen kappa", "two raters", "inter-rater agreement", "weighted kappa", "reliability"], ja: ["Cohenのκ", "2評価者", "評価者間一致", "重み付きκ", "信頼性"] },
  overloads: [{ id: 'sig-01', columns: { ratings: 'matrix' }, columnKinds: { ratings: { kind: 'raters', min: 2, max: 2 } }, example: { data: { dataset: 'rater-agreement' }, columns: { ratings: ['rater_a', 'rater_b'] } }}],
};
