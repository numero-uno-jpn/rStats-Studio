// rStats.js skewness (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'skewness', area: 'descriptive', category: 'describe',
  title: { en: "Sample skewness", ja: "標本歪度" },
  terms: { en: ["skewness", "asymmetry", "third moment", "distribution shape", "moment estimator"], ja: ["歪度", "非対称性", "3次モーメント", "分布形状", "モーメント推定量"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.type': 3 } }}],
};
