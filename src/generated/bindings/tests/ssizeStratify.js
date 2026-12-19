// rStats.js ssizeStratify (rstats-ui metadata: tests-4.json).
export default {
  fn: 'ssizeStratify', area: 'tests', category: 'survival',
  title: { en: "Sample size for a stratified log-rank test", ja: "層別ログランク検定の標本サイズ" },
  terms: { en: ["stratified log-rank", "sample size", "survival", "hazard ratio", "exponential model"], ja: ["層別ログランク検定", "標本サイズ", "生存時間", "ハザード比", "指数モデル"] },
  overloads: [{ id: 'sig-01', example: { values: { power: 0.8, timeUnit: 5, gVec: [0.5, 0.5], PVec: [0.5, 0.5], HR: 0.7, lambda0Vec: [0.1, 0.12] } }}],
};
