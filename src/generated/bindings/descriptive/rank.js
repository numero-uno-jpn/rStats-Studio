// rStats.js rank (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'rank', area: 'descriptive', category: 'describe',
  title: { en: "Sample ranks", ja: "標本順位" },
  terms: { en: ["rank", "ties", "average rank", "ordered observations", "nonparametric"], ja: ["順位", "同順位", "平均順位", "順序付き観測", "ノンパラメトリック"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
