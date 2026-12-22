// rStats.js scale (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'scale', area: 'descriptive', category: 'multivariate',
  title: { en: "Center and scale a numeric matrix", ja: "数値行列の中心化と尺度化" },
  terms: { en: ["scale", "standardize", "center", "z scores", "matrix columns"], ja: ["scale", "標準化", "中心化", "Zスコア", "行列の列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'variables' } }, example: { data: { dataset: 'rater-agreement' }, columns: { x: ['rater_a', 'rater_b', 'rater_c'] } }}],
};
