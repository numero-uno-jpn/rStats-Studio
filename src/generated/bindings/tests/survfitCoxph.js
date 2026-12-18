// rStats.js survfitCoxph (rstats-ui metadata: tests-4.json).
export default {
  fn: 'survfitCoxph', area: 'tests', category: 'survival',
  title: { en: "Adjusted survival curves from a Cox model", ja: "Cox モデルによる調整済み生存曲線" },
  terms: { en: ["Cox model", "adjusted survival curves", "covariate profiles", "survival prediction", "hazard regression"], ja: ["Coxモデル", "調整済み生存曲線", "共変量プロファイル", "生存予測", "ハザード回帰"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Fit from time, event and covariate matrix', ja: '時間・イベント・共変量行列から当てはめ' }, columns: { time: 'values', status: 'values', x: 'matrix', 'options.newdata': 'data' }, example: { data: { sample: 'survival-cohort' }, columns: { time: 'follow_up_time', status: 'event', x: ['age_years', 'biomarker_z'] } } },
    { id: 'sig-02', label: { en: 'Existing Cox model fit', ja: '既存の Cox モデル' }, models: { fit: ['coxph'] }, columns: { 'options.newdata': 'data' }, example: { data: { sample: 'survival-cohort' }, models: { fit: 'coxph' } } },
  ],
};
