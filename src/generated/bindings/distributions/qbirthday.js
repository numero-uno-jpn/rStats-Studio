// rStats.js qbirthday (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qbirthday', area: 'distributions', category: 'describe',
  title: { en: "Birthday problem quantile", ja: "誕生日問題の分位点" },
  terms: { en: ["birthday problem","quantile","collision probability","number of people","occupancy problem"], ja: ["誕生日問題","分位点","一致確率","人数","占有問題"] },
  overloads: [{ id: 'sig-01', example: { values: { prob: 0.5, 'options.classes': 365, 'options.coincident': 2 } } }],
};
