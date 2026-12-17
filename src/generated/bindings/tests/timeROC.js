// rStats.js timeROC (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROC',
  area: 'tests',
  category: 'survival',
  title: { en: "Time-dependent ROC curves for censored survival data", ja: "打ち切り生存データの時間依存 ROC 曲線" },
  terms: { en: ["time-dependent ROC", "censored data", "competing risks", "AUC", "inverse probability weighting"], ja: ["時間依存ROC", "打ち切りデータ", "競合リスク", "AUC", "逆確率重み付け"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { time: 'values', delta: 'values', marker: 'values', 'options.times': 'values', 'options.otherMarkers': 'matrix' } }],
};
