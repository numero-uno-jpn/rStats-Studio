// rStats.js qgamma (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qgamma', area: 'distributions', category: 'describe',
  title: { en: "Gamma distribution quantile", ja: "ガンマ分布の分位点" },
  terms: { en: ["gamma distribution","quantile function","shape parameter","rate parameter","scale parameter"], ja: ["ガンマ分布","分位点関数","形状パラメータ","率パラメータ","尺度パラメータ"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], shape: 2, 'options.rate': 1 } } }],
};
