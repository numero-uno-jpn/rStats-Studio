// rStats.js timepoints (rstats-ui metadata: tests-4.json).
export default {
  fn: 'timepoints', area: 'tests', category: 'survival',
  title: { en: "Evaluate cumulative-incidence curves at selected times", ja: "指定時点での累積発生率曲線の評価" },
  terms: { en: ["competing risks", "cumulative incidence", "timepoints", "Fine Gray", "event probability"], ja: ["競合リスク", "累積発生率", "timepoints", "Fine–Gray", "イベント確率"] },
  overloads: [{ id: 'sig-01', models: { fit: ['cuminc'] }, example: { data: { dataset: 'competing-risks-cohort' }, models: { fit: 'cuminc' }, values: { times: [10, 20, 30] } }}],
};
