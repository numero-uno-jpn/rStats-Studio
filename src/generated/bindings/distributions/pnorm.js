// rStats.js pnorm (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pnorm', area: 'distributions', category: 'describe',
  title: { en: "Normal distribution function", ja: "正規分布の累積分布関数" },
  terms: { en: ["normal distribution","Gaussian distribution","cumulative distribution","mean","standard deviation"], ja: ["正規分布","ガウス分布","累積分布関数","平均","標準偏差"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [-3, -2, -1, 0, 1, 2, 3], 'options.mean': 0, 'options.sd': 1 } } }],
};
