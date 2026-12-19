// rStats.js timeROCAucCurve (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROCAucCurve', area: 'tests', category: 'survival',
  title: { en: "Time-dependent AUC curve and confidence band", ja: "時間依存 AUC 曲線と信頼帯" },
  terms: { en: ["time-dependent AUC", "confidence interval", "simultaneous band", "iid representation", "timeROC"], ja: ["時間依存AUC", "信頼区間", "同時信頼帯", "iid表現", "timeROC"] },
  overloads: [{ id: 'sig-01', models: { fit: ['timeROC'] }, example: { data: { dataset: 'competing-risks-cohort' }, models: { fit: 'timeROC' } }}],
};
