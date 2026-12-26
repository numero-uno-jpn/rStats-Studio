// rStats.js coxme (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'coxme',
  area: 'mixed',
  category: 'survival',
  title: { en: "Cox model with Gaussian random effects", ja: "ガウスランダム効果付き Cox モデル" },
  terms: { en: ["Cox mixed model", "Gaussian random effects", "frailty", "survival", "coxme"], ja: ["Cox混合モデル", "ガウスランダム効果", "フレイルティ", "生存時間", "coxme"] },
  fits: true,
  overloads: [{ id: 'sig-01', formula: { path: 'formula', template: 'Surv({time}, {event}) ~ {predictors} + (1 | {group})', slots: { time: { role: 'time', label: { en: 'Time', ja: '時間' } }, event: { role: 'event', label: { en: 'Event', ja: 'イベント' } }, predictors: { role: 'predictor', multiple: true, label: { en: 'Predictors', ja: '説明変数' } }, group: { role: 'group', label: { en: 'Repeated within (person, site, …)', ja: 'くり返しのまとまり (同じ人・施設など)' } } } }, columns: { 'options.weights': 'values' }, hidden: ['options.contrasts'], example: { data: { dataset: 'coxme-clinic-survival' }, slots: { time: 'follow_up_time', event: 'event', predictors: ['treatment'], group: 'clinic_id' }, levels: { event: [0, 1] } } }],
};
