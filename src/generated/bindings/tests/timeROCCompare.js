// rStats.js timeROCCompare (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROCCompare',
  area: 'tests',
  category: 'survival',
  title: { en: "Comparison of time-dependent AUCs", ja: "時間依存 AUC の比較" },
  terms: { en: ["time-dependent AUC", "marker comparison", "z test", "multiple times", "timeROC"], ja: ["時間依存AUC", "マーカー比較", "z検定", "複数時点", "timeROC"] },
  overloads: [{ id: 'sig-01', models: { x: ['timeROC'], y: ['timeROC'] } }],
};
