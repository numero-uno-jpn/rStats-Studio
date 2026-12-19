// rStats.js timeROCConfint (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROCConfint', area: 'tests', category: 'survival',
  title: { en: "Confidence intervals for time-dependent AUC", ja: "時間依存 AUC の信頼区間" },
  terms: { en: ["time-dependent AUC", "confidence interval", "simultaneous band", "iid representation", "timeROC"], ja: ["時間依存AUC", "信頼区間", "同時信頼帯", "iid表現", "timeROC"] },
  overloads: [{ id: 'sig-01', models: { fit: ['timeROC'] }, example: { data: { dataset: 'competing-risks-cohort' }, models: { fit: 'timeROC' } }}],
};
