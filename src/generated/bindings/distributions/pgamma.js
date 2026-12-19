// rStats.js pgamma (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pgamma', area: 'distributions', category: 'describe',
  title: { en: "Gamma distribution function", ja: "ガンマ分布の累積分布関数" },
  terms: { en: ["gamma distribution","cumulative distribution","shape parameter","rate parameter","lower tail"], ja: ["ガンマ分布","累積分布関数","形状パラメータ","率パラメータ","下側確率"] },
  overloads: [{ id: 'sig-01', example: { values: { q: [0, 0.5, 1, 2, 3, 4], shape: 2, 'options.rate': 1 } } }],
};
