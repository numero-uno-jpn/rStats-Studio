// rStats.js medpolish (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'medpolish', area: 'descriptive', category: 'multivariate',
  title: { en: "Median polish of a two-way table", ja: "二元配置表の中央値ポリッシュ" },
  terms: { en: ["median polish", "two-way table", "row effects", "column effects", "Tukey"], ja: ["中央値ポリッシュ", "二元配置表", "行効果", "列効果", "Tukey"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'cells', min: 2 } }, example: { data: { dataset: 'rater-agreement' }, columns: { x: ['rater_a', 'rater_b', 'rater_c'] } }}],
};
