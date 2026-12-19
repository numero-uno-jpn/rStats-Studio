// rStats.js cusum (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cusum', area: 'descriptive', category: 'quality',
  title: { en: "Cumulative sum control chart", ja: "累積和管理図" },
  terms: { en: ["CUSUM", "control chart", "process monitoring", "reference value", "decision interval"], ja: ["CUSUM", "管理図", "工程監視", "参照値", "判定区間"] },
  overloads: [{ id: 'sig-01', columns: { data: 'values', 'options.newdata': 'values' }, example: { values: { data: [10.1, 9.8, 10.2, 10.4, 9.9, 10.3, 9.7, 10.5], 'options.center': 10, 'options.stdDev': 1, 'options.seShift': 1, 'options.decisionInterval': 5 } }}],
};
