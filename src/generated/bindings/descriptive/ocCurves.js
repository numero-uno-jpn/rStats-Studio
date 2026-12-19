// rStats.js ocCurves (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'ocCurves', area: 'descriptive', category: 'quality',
  title: { en: "Operating characteristic curves for control charts", ja: "管理図の OC 曲線" },
  terms: { en: ["operating characteristic", "OC curve", "control chart", "process shift", "detection probability"], ja: ["動作特性", "OC曲線", "管理図", "工程シフト", "検出確率"] },
  overloads: [{ id: 'sig-01', models: { chart: ['qcc'] }, example: { values: { data: [10.1, 9.8, 10.2, 10.4, 9.9, 10.3, 9.7, 10.5], 'options.type': 'xbar.one' }, models: { chart: 'qcc' } }}],
};
