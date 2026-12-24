// rStats.js pwrF2Test (rstats-ui metadata: tests-3.json).
export default {
  fn: 'pwrF2Test', area: 'tests', category: 'models',
  title: { en: "Power of a general linear model F test", ja: "一般線形モデルの F 検定の検出力" },
  terms: { en: ["general linear model","F test","Cohen f squared","degrees of freedom","power analysis"], ja: ["一般線形モデル","F検定","Cohenのf二乗","自由度","検出力分析"] },
  overloads: [{ id: 'sig-01', solves: [['options.v'], ['options.power'], ['options.f2'], ['options.u']], example: { values: {"options.u":2,"options.v":100,"options.f2":0.15,"options.sigLevel":0.05} } }],
};
