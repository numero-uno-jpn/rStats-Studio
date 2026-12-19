// rStats.js confintGlmer (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'confintGlmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Confidence intervals for generalized linear mixed-model parameters", ja: "一般化線形混合モデルパラメータの信頼区間" },
  terms: { en: ["GLMM", "confidence intervals", "profile likelihood", "Wald intervals", "bootstrap"], ja: ["GLMM", "信頼区間", "プロファイル尤度", "Wald区間", "ブートストラップ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['glmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'glmer' }, values: { 'options.method': 'Wald' } } }],
};
