// rStats.js survreg (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survreg', area: 'tests', category: 'survival',
  title: { en: "Parametric survival regression model", ja: "パラメトリック生存回帰モデル" },
  terms: { en: ["survival regression", "parametric model", "Weibull", "lognormal", "accelerated failure time", "censoring"], ja: ["生存回帰", "パラメトリックモデル", "Weibull", "対数正規", "加速故障時間", "打ち切り"] },
  fits: true,
  overloads: [{ id: 'sig-02', more: ['options.scale'], formula: { path: 'formula', template: 'Surv({time}, {event}) ~ {predictors}', slots: { time: { role: 'time', label: { en: 'Time', ja: '時間' } }, event: { role: 'event', label: { en: 'Event', ja: 'イベント' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.contrasts'], example: { data: { sample: 'survival-cohort' }, slots: { time: 'follow_up_time', event: 'event', predictors: ['age_years', 'biomarker_z'] }, levels: { event: [0, 1] } } }],
};
