// rStats.js cusum (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cusum', area: 'descriptive', category: 'quality',
  title: { en: "Cumulative sum control chart", ja: "累積和管理図" },
  terms: { en: ["CUSUM", "control chart", "process monitoring", "reference value", "decision interval"], ja: ["CUSUM", "管理図", "工程監視", "参照値", "判定区間"] },
  overloads: [{ id: 'sig-01', offered: { 'options.stdDev': ['MR', 'SD'] }, more: ['options.newdata'], columns: { data: 'values', 'options.newdata': 'values' }, example: { data: { dataset: 'basic-vectors' }, columns: { data: 'x' }, values: { 'options.center': 3.5, 'options.stdDev': 1.5, 'options.seShift': 1, 'options.decisionInterval': 5 } }}],
};
