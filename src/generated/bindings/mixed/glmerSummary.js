// rStats.js glmerSummary (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'glmerSummary',
  area: 'mixed',
  category: 'models',
  title: { en: "Summary of a generalized linear mixed model", ja: "一般化線形混合モデルの要約" },
  terms: { en: ["GLMM", "model summary", "fixed effects", "random effects", "variance components"], ja: ["GLMM", "モデル要約", "固定効果", "ランダム効果", "分散成分"] },
  overloads: [{ id: 'sig-01', hidden: ['options'], models: { fit: ['glmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'glmer' } } }],
};
