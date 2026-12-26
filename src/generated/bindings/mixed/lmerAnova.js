// rStats.js lmerAnova (rstats-ui metadata: mixed-1.json).
export default {
  fn: 'lmerAnova',
  area: 'mixed',
  category: 'models',
  title: { en: "ANOVA and likelihood-ratio comparisons for LMMs", ja: "LMM の分散分析と尤度比比較" },
  terms: { en: ["LMM", "ANOVA", "Satterthwaite degrees of freedom", "likelihood ratio", "nested models"], ja: ["LMM", "分散分析", "Satterthwaite自由度", "尤度比", "入れ子モデル"] },
  overloads: [
    { id: 'sig-01', label: { en: 'ANOVA of one LMM', ja: '単一 LMM の分散分析' }, models: { fit: ['lmer'] }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' } } },
    { id: 'sig-02', label: { en: 'Compare several LMMs', ja: '複数 LMM の比較' }, models: { fits: { kinds: ['lmer'], multiple: true } }, example: { data: { dataset: 'longitudinal-mixed' }, models: { fits: [{ fn: 'lmer', slots: { response: 'outcome', predictors: ['time'], group: 'subject_id' } }, { fn: 'lmer', slots: { response: 'outcome', predictors: ['time', 'treatment'], group: 'subject_id' } }] } } },
  ],
};
