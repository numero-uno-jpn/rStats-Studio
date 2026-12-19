// rStats.js survdiff (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survdiff', area: 'tests', category: 'survival',
  title: { en: "Test of differences between survival curves", ja: "生存曲線の差の検定" },
  terms: { en: ["survdiff", "log-rank test", "G rho family", "survival curves", "group comparison"], ja: ["survdiff", "ログランク検定", "G-rho族", "生存曲線", "群間比較"] },
  overloads: [{ id: 'sig-01', columns: { time: 'values', status: 'values', group: 'values' }, example: { data: { sample: 'survival-cohort' }, columns: { time: 'follow_up_time', status: 'event', group: 'treatment' } }}],
};
