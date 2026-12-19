// rStats.js coxmePredict (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'coxmePredict',
  area: 'mixed',
  category: 'survival',
  title: { en: "Predictions from a Cox mixed model", ja: "Cox 混合モデルの予測" },
  terms: { en: ["Cox mixed model", "linear predictor", "risk score", "random effects", "coxme"], ja: ["Cox混合モデル", "線形予測子", "リスクスコア", "ランダム効果", "coxme"] },
  overloads: [{ id: 'sig-01', models: { fit: ['coxme'] }, example: { data: { dataset: 'coxme-clinic-survival' }, models: { fit: 'coxme' }, values: { type: 'risk' } } }],
};
