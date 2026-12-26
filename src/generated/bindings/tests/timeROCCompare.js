// rStats.js timeROCCompare (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timeROCCompare', area: 'tests', category: 'survival',
  title: { en: "Comparison of time-dependent AUCs", ja: "時間依存 AUC の比較" },
  terms: { en: ["time-dependent AUC", "marker comparison", "z test", "multiple times", "timeROC"], ja: ["時間依存AUC", "マーカー比較", "z検定", "複数時点", "timeROC"] },
  overloads: [{ id: 'sig-01', models: { x: ['timeROC'], y: ['timeROC'] }, example: { data: { sample: 'survival-cohort' }, models: { x: { fn: 'timeROC', columns: { time: 'follow_up_time', delta: 'event', marker: 'age_years' }, values: { 'options.times': [12, 24, 36], 'options.cause': 1, 'options.iid': true } }, y: { fn: 'timeROC', columns: { time: 'follow_up_time', delta: 'event', marker: 'biomarker_z' }, values: { 'options.times': [12, 24, 36], 'options.cause': 1, 'options.iid': true } } } } }],
};
