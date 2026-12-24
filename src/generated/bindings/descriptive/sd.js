// rStats.js sd (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'sd', area: 'descriptive', category: 'describe',
  title: { en: "Sample standard deviation", ja: "標本標準偏差" },
  terms: { en: ["standard deviation", "sample variance", "dispersion", "n minus one"], ja: ["標準偏差", "標本分散", "散らばり", "n−1"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } }}],
};
