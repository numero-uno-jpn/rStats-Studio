// rStats.js qhyper (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'qhyper', area: 'distributions', category: 'describe',
  title: { en: "Hypergeometric distribution quantile", ja: "超幾何分布の分位点" },
  terms: { en: ["hypergeometric distribution","quantile function","sampling without replacement","population counts","discrete distribution"], ja: ["超幾何分布","分位点関数","非復元抽出","母集団の個数","離散分布"] },
  overloads: [{ id: 'sig-01', example: { values: { p: [0.05, 0.25, 0.5, 0.75, 0.95], m: 5, n: 7, k: 4 } } }],
};
