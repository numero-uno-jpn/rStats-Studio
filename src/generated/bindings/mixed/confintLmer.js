// rStats.js confintLmer (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'confintLmer',
  area: 'mixed',
  category: 'models',
  title: { en: "Confidence intervals for linear mixed-model parameters", ja: "線形混合モデルパラメータの信頼区間" },
  terms: { en: ["LMM", "confidence intervals", "profile likelihood", "Wald intervals", "bootstrap"], ja: ["LMM", "信頼区間", "プロファイル尤度", "Wald区間", "ブートストラップ"] },
  overloads: [{ id: 'sig-01', models: { fit: ['lmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' }, values: { 'options.method': 'Wald' } } }],
};
