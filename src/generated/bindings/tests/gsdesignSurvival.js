// rStats.js gsdesignSurvival (rstats-ui metadata: tests-2.json).
export default {
  fn: 'gsdesignSurvival',
  area: 'tests',
  category: 'survival',
  title: { en: "Group sequential design for survival curves", ja: "生存曲線比較の群逐次デザイン" },
  terms: { en: ["group sequential design", "survival", "log-rank test", "hazard ratio", "event count"], ja: ["群逐次デザイン", "生存時間", "ログランク検定", "ハザード比", "イベント数"] },
  overloads: [{ id: 'sig-01', example: { values: { ifrac: [0.25, 0.5, 0.75, 1], hazRatio: 0.7 } } }],
};
