// rStats.js lmerPredict (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'lmerPredict',
  area: 'mixed',
  category: 'models',
  title: { en: "Predictions from a linear mixed model", ja: "線形混合モデルの予測" },
  terms: { en: ["LMM", "predictions", "conditional predictions", "marginal predictions", "new data"], ja: ["LMM", "予測", "条件付き予測", "周辺予測", "新しいデータ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' }, values: { 'options.reForm': false } } }],
};
