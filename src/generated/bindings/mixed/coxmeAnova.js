// rStats.js coxmeAnova (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'coxmeAnova',
  area: 'mixed',
  category: 'models',
  title: { en: "Analysis of deviance for Cox mixed models", ja: "Cox 混合モデルの逸脱度分析" },
  terms: { en: ["Cox mixed model", "analysis of deviance", "likelihood ratio", "nested models", "coxme"], ja: ["Cox混合モデル", "逸脱度分析", "尤度比", "入れ子モデル", "coxme"] },
  overloads: [{ id: 'sig-01', models: { fits: { kinds: ['coxme', 'coxph'], multiple: true } }, example: { data: { dataset: 'coxme-clinic-survival' }, models: { fits: ['coxme'] } } }],
};
