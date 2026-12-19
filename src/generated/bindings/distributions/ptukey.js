// rStats.js ptukey (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'ptukey', area: 'distributions', category: 'describe',
  title: { en: "Studentized range distribution function", ja: "スチューデント化範囲分布の累積分布関数" },
  terms: { en: ["studentized range","Tukey HSD","cumulative distribution","number of means","degrees of freedom"], ja: ["スチューデント化範囲","Tukey HSD","累積分布関数","平均数","自由度"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0.5, 1, 2, 3, 4], nmeans: 4, df: 20 } } }],
};
