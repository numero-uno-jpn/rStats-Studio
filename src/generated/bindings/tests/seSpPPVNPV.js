// rStats.js seSpPPVNPV (rstats-ui metadata: tests-4.json).
export default {
  fn: 'seSpPPVNPV', area: 'tests', category: 'survival',
  title: { en: "Time-dependent sensitivity, specificity and predictive values", ja: "時間依存感度・特異度・予測値" },
  terms: { en: ["time-dependent sensitivity", "specificity", "PPV", "NPV", "competing risks", "timeROC"], ja: ["時間依存感度", "特異度", "PPV", "NPV", "競合リスク", "timeROC"] },
  overloads: [{ id: 'sig-01', columns: { time: 'values', delta: 'values', marker: 'values', 'options.otherMarkers': 'matrix' }, columnKinds: { 'options.otherMarkers': { kind: 'covariates' } }, example: { data: { dataset: 'competing-risks-cohort' }, columns: { time: 'follow_up_time', delta: 'status', marker: 'treatment_score' }, values: { cutpoint: 0.5, 'options.times': [10, 20, 30], 'options.cause': 1 } }}],
};
