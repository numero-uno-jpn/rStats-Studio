// rStats.js weightedMean (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'weightedMean', area: 'descriptive', category: 'describe',
  title: { en: "Weighted mean", ja: "加重平均" },
  terms: { en: ["weighted mean", "weights", "average", "weighted observations", "central tendency"], ja: ["加重平均", "重み", "平均", "重み付き観測", "代表値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', w: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', w: 'flipper_length_mm' } }],
};
