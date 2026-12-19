// rStats.js qnorm (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qnorm', area: 'distributions', category: 'describe',
  title: { en: "Normal distribution quantile", ja: "正規分布の分位点" },
  terms: { en: ["normal distribution","Gaussian distribution","quantile function","mean","standard deviation"], ja: ["正規分布","ガウス分布","分位点関数","平均","標準偏差"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], 'options.mean': 0, 'options.sd': 1 } } }],
};
