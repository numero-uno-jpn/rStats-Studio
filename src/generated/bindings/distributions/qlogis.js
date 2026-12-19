// rStats.js qlogis (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qlogis', area: 'distributions', category: 'describe',
  title: { en: "Logistic distribution quantile", ja: "ロジスティック分布の分位点" },
  terms: { en: ["logistic distribution","quantile function","location parameter","scale parameter","inverse distribution"], ja: ["ロジスティック分布","分位点関数","位置パラメータ","尺度パラメータ","逆分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], 'options.location': 0, 'options.scale': 1 } } }],
};
