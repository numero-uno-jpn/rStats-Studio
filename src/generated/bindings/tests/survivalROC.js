// rStats.js survivalROC (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survivalROC', area: 'tests', category: 'survival',
  title: { en: "Time-dependent ROC curve for survival data", ja: "生存データの時間依存 ROC 曲線" },
  terms: { en: ["time-dependent ROC", "survival", "marker", "sensitivity", "specificity", "prediction time"], ja: ["時間依存ROC", "生存時間", "マーカー", "感度", "特異度", "予測時点"] },
  overloads: [{ id: 'sig-01', columns: { time: 'values', status: 'values', marker: 'values' }, example: { data: { sample: 'survival-cohort' }, columns: { time: 'follow_up_time', status: 'event', marker: 'biomarker_z' }, values: { 'options.predictTime': 30 } }}],
};
