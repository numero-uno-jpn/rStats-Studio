// rStats.js timeROC (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROC', area: 'tests', category: 'survival',
  title: { en: "Time-dependent ROC curves for censored survival data", ja: "打ち切り生存データの時間依存 ROC 曲線" },
  terms: { en: ["time-dependent ROC", "censored data", "competing risks", "AUC", "inverse probability weighting"], ja: ["時間依存ROC", "打ち切りデータ", "競合リスク", "AUC", "逆確率重み付け"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { time: 'values', delta: 'values', marker: 'values', 'options.otherMarkers': 'matrix' }, columnKinds: { 'options.otherMarkers': { kind: 'covariates' } }, example: { data: { dataset: 'competing-risks-cohort' }, columns: { time: 'follow_up_time', delta: 'status', marker: 'treatment_score' }, values: { 'options.times': [10, 20, 30], 'options.cause': 1, 'options.iid': true } }}],
};
