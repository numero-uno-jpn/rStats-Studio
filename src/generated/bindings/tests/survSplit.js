// rStats.js survSplit (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survSplit', area: 'tests', category: 'survival',
  title: { en: "Split survival data at specified times", ja: "指定時点での生存データの分割" },
  terms: { en: ["survival data", "counting process", "time splitting", "start stop intervals", "time-dependent covariates"], ja: ["生存データ", "計数過程", "時間分割", "開始・終了区間", "時間依存共変量"] },
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: 'Surv({time}, {event}) ~ {predictors}', slots: { time: { role: 'time', label: { en: 'Time', ja: '時間' } }, event: { role: 'event', label: { en: 'Event', ja: 'イベント' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Variables', ja: '変数' } } } }, example: { data: { sample: 'survival-cohort' }, slots: { time: 'follow_up_time', event: 'event', predictors: ['treatment', 'age_years'] }, levels: { event: [0, 1] }, values: { 'options.cut': [20, 40, 60] } } }],
};
