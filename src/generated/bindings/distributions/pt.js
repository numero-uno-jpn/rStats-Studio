// rStats.js pt (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pt', area: 'distributions', category: 'describe',
  title: { en: "Student t distribution function", ja: "Studentのt分布の累積分布関数" },
  terms: { en: ["Student t distribution","cumulative distribution","degrees of freedom","noncentrality","lower tail"], ja: ["Studentのt分布","累積分布関数","自由度","非心度","下側確率"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [-3, -2, -1, 0, 1, 2, 3], df: 10 } } }],
};
