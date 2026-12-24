// rStats.js cv (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cv', area: 'descriptive', category: 'describe',
  title: { en: "Coefficient of variation", ja: "変動係数" },
  terms: { en: ["coefficient of variation","relative variability","standard deviation","mean"], ja: ["変動係数","相対変動","標準偏差","平均"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } } }],
};
