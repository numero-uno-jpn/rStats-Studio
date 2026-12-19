// rStats.js hist (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'hist', area: 'descriptive', category: 'describe',
  title: { en: "Histogram", ja: "ヒストグラム" },
  terms: { en: ["histogram", "frequency", "density", "breaks", "bin width"], ja: ["ヒストグラム", "度数", "密度", "階級境界", "階級幅"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.breaks': 'FD' } }}],
};
