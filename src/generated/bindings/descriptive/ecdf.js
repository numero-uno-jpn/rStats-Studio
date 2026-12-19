// rStats.js ecdf (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'ecdf', area: 'descriptive', category: 'describe',
  title: { en: "Empirical cumulative distribution function", ja: "経験累積分布関数" },
  terms: { en: ["empirical distribution","ECDF","cumulative probability","step function"], ja: ["経験分布","ECDF","累積確率","階段関数"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
