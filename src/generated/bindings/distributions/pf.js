// rStats.js pf (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pf', area: 'distributions', category: 'describe',
  title: { en: "F distribution function", ja: "F分布の累積分布関数" },
  terms: { en: ["F distribution","cumulative distribution","numerator degrees of freedom","denominator degrees of freedom","noncentral F"], ja: ["F分布","累積分布関数","分子の自由度","分母の自由度","非心F分布"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0.25, 0.5, 1, 2, 4], df1: 5, df2: 20 } } }],
};
