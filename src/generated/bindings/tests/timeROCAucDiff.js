// rStats.js timeROCAucDiff (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROCAucDiff',
  area: 'tests',
  category: 'survival',
  title: { en: "Difference between time-dependent AUC curves", ja: "時間依存 AUC 曲線の差" },
  terms: { en: ["time-dependent AUC", "AUC difference", "confidence interval", "paired markers", "timeROC"], ja: ["時間依存AUC", "AUC差", "信頼区間", "対応マーカー", "timeROC"] },
  overloads: [{ id: 'sig-01', models: { x: ['timeROC'], y: ['timeROC'] } }],
};
