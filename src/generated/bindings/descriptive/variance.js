// rStats.js variance (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'variance', area: 'descriptive', category: 'describe',
  title: { en: "Sample variance", ja: "標本分散" },
  terms: { en: ["variance", "sample variance", "dispersion", "standard deviation", "n minus one"], ja: ["分散", "標本分散", "散らばり", "標準偏差", "不偏分散"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } }}],
};
