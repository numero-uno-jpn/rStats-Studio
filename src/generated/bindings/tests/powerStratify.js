// rStats.js powerStratify (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerStratify',
  area: 'tests',
  category: 'survival',
  title: { en: "Power of a stratified log-rank test", ja: "層別ログランク検定の検出力" },
  terms: { en: ["stratified log-rank", "survival power", "hazard ratio", "exponential survival", "sample size"], ja: ["層別ログランク検定", "生存時間の検出力", "ハザード比", "指数生存", "標本サイズ"] },
  overloads: [{ id: 'sig-01'  , example: { values: { n: 300, timeUnit: 5, gVec: [0.5, 0.5], PVec: [0.5, 0.5], HR: 0.7, lambda0Vec: [0.1, 0.12] } }}],
};
