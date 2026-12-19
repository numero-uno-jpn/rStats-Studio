// rStats.js powerEpi (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerEpi',
  area: 'tests',
  category: 'survival',
  title: { en: "Power of a Cox model", ja: "Cox モデルの検出力" },
  terms: { en: ["Cox model", "survival power", "Schoenfeld", "hazard ratio", "sample size"], ja: ["Coxモデル", "生存時間の検出力", "Schoenfeld", "ハザード比", "標本サイズ"] },
  overloads: [{ id: 'sig-01'  , example: { values: { n: 200, theta: 0.7, p: 0.5, psi: 0.6, rho2: 0.1 } }}],
};
