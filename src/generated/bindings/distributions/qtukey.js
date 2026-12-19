// rStats.js qtukey (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qtukey', area: 'distributions', category: 'describe',
  title: { en: "Studentized range distribution quantile", ja: "スチューデント化範囲分布の分位点" },
  terms: { en: ["studentized range","Tukey HSD","quantile function","number of means","degrees of freedom"], ja: ["スチューデント化範囲","Tukey HSD","分位点関数","平均数","自由度"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], nmeans: 4, df: 20 } } }],
};
