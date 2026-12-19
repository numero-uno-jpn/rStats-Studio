// rStats.js qcauchy (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qcauchy', area: 'distributions', category: 'describe',
  title: { en: "Cauchy distribution quantile", ja: "コーシー分布の分位点" },
  terms: { en: ["Cauchy distribution","quantile function","location parameter","scale parameter","heavy tails"], ja: ["コーシー分布","分位点関数","位置パラメータ","尺度パラメータ","裾の重い分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], 'options.location': 0, 'options.scale': 1 } } }],
};
