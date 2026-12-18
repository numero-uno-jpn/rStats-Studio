// rStats.js numDEpi (rstats-ui metadata: tests-3.json).
export default {
  fn: 'numDEpi',
  area: 'tests',
  category: 'survival',
  title: { en: "Required events for a survival study", ja: "生存時間研究に必要なイベント数" },
  terms: { en: ["required events", "sample size", "Schoenfeld", "hazard ratio", "survival power"], ja: ["必要イベント数", "標本サイズ", "Schoenfeld", "ハザード比", "生存時間の検出力"] },
  overloads: [{ id: 'sig-01'  , example: { values: { power: 0.8, theta: 0.7, p: 0.5, rho2: 0.1 } }}],
};
