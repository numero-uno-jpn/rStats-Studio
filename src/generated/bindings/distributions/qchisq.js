// rStats.js qchisq (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qchisq', area: 'distributions', category: 'describe',
  title: { en: "Chi-squared distribution quantile", ja: "カイ二乗分布の分位点" },
  terms: { en: ["chi-squared distribution","quantile function","degrees of freedom","noncentrality","lower tail"], ja: ["カイ二乗分布","分位点関数","自由度","非心度","下側確率"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], df: 4 } } }],
};
