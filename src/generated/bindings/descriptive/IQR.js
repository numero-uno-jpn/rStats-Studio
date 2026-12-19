// rStats.js IQR (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'IQR', area: 'descriptive', category: 'describe',
  title: { en: "Interquartile range", ja: "四分位範囲" },
  terms: { en: ["interquartile range", "IQR", "quartiles", "dispersion", "spread"], ja: ["四分位範囲", "IQR", "四分位数", "散らばり", "ばらつき"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
