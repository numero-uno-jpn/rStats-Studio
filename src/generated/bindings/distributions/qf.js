// rStats.js qf (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qf', area: 'distributions', category: 'describe',
  title: { en: "F distribution quantile", ja: "F分布の分位点" },
  terms: { en: ["F distribution","quantile function","numerator degrees of freedom","denominator degrees of freedom","noncentral F"], ja: ["F分布","分位点関数","分子の自由度","分母の自由度","非心F分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], df1: 5, df2: 20 } } }],
};
