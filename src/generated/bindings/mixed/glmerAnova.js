// rStats.js glmerAnova (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'glmerAnova',
  area: 'mixed',
  category: 'models',
  title: { en: "ANOVA and likelihood-ratio comparisons for GLMMs", ja: "GLMM の分散分析と尤度比比較" },
  terms: { en: ["GLMM", "ANOVA", "likelihood ratio", "nested models", "fixed effects"], ja: ["GLMM", "分散分析", "尤度比", "入れ子モデル", "固定効果"] },
  overloads: [
    { id: 'sig-01', hidden: ['options'], label: { en: 'ANOVA of one GLMM', ja: '単一 GLMM の分散分析' }, models: { fit: ['glmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'glmer' } } },
    { id: 'sig-02', label: { en: 'Compare several mixed models', ja: '複数の混合モデルを比較' }, models: { fits: { kinds: ['glmer', 'lmer', 'glm'], multiple: true } }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fits: [{ fn: 'glmer', slots: { response: 'event', predictors: ['time'], group: 'subject_id' } }, { fn: 'glmer', slots: { response: 'event', predictors: ['time', 'treatment'], group: 'subject_id' } }] } } },
  ],
};
