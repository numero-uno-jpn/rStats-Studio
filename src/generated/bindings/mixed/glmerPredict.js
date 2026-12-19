// rStats.js glmerPredict (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'glmerPredict',
  area: 'mixed',
  category: 'models',
  title: { en: "Predictions from a generalized linear mixed model", ja: "一般化線形混合モデルの予測" },
  terms: { en: ["GLMM", "predicted probabilities", "conditional predictions", "marginal predictions", "new data"], ja: ["GLMM", "予測確率", "条件付き予測", "周辺予測", "新しいデータ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'glmer' }, values: { 'options.type': 'response', 'options.reForm': false } } }],
};
