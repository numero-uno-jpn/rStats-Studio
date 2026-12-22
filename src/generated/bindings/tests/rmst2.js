// rStats.js rmst2 (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rmst2', area: 'tests', category: 'survival',
  title: { en: "Restricted mean survival time and time lost", ja: "制限平均生存時間と制限平均損失時間" },
  terms: { en: ["restricted mean survival time", "RMST", "RMTL", "Kaplan Meier", "competing risks"], ja: ["制限平均生存時間", "RMST", "RMTL", "Kaplan–Meier", "競合リスク"] },
  overloads: [{ id: 'sig-01', columns: { time: 'values', status: 'values', arm: 'values', 'options.covariates': 'matrix' }, columnKinds: { 'options.covariates': { kind: 'covariates' } }, example: { data: { sample: 'survival-cohort' }, columns: { time: 'follow_up_time', status: 'event', arm: 'treatment' } }}],
};
