// rStats.js pchisq (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pchisq', area: 'distributions', category: 'describe',
  title: { en: "Chi-squared distribution function", ja: "カイ二乗分布の累積分布関数" },
  terms: { en: ["chi-squared distribution","cumulative distribution","degrees of freedom","noncentrality","lower tail"], ja: ["カイ二乗分布","累積分布関数","自由度","非心度","下側確率"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0.25, 1, 2, 4, 8, 12], df: 4 } } }],
};
