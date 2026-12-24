// rStats.js geometricMean (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'geometricMean', area: 'descriptive', category: 'describe',
  title: { en: "Geometric mean", ja: "幾何平均" },
  terms: { en: ["geometric mean","log mean","positive data","central tendency"], ja: ["幾何平均","対数平均","正値データ","代表値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } } }],
};
