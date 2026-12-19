// rStats.js qpois (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qpois', area: 'distributions', category: 'describe',
  title: { en: "Poisson distribution quantile", ja: "ポアソン分布の分位点" },
  terms: { en: ["Poisson distribution","quantile function","rate parameter","count data","discrete distribution"], ja: ["ポアソン分布","分位点関数","率パラメータ","カウントデータ","離散分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], lambda: 3.5 } } }],
};
