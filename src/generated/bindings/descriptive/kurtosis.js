// rStats.js kurtosis (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'kurtosis', area: 'descriptive', category: 'describe',
  title: { en: "Excess kurtosis", ja: "超過尖度" },
  terms: { en: ["kurtosis", "excess kurtosis", "distribution shape", "fourth moment", "tail weight"], ja: ["尖度", "超過尖度", "分布形状", "4次モーメント", "裾の重さ"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
