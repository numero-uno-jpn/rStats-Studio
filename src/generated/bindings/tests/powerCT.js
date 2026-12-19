// rStats.js powerCT (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerCT',
  area: 'tests',
  category: 'survival',
  title: { en: "Freedman clinical-trial power", ja: "Freedman 臨床試験の検出力" },
  terms: { en: ["clinical trial power", "Freedman method", "hazard ratio", "survival analysis", "sample size"], ja: ["臨床試験の検出力", "Freedman法", "ハザード比", "生存時間解析", "標本サイズ"] },
  overloads: [{ id: 'sig-01'  , example: { values: { nE: 100, nC: 100, pE: 0.2, pC: 0.3, RR: 0.7 } }}],
};
