// rStats.js emtrends (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'emtrends',
  area: 'emmeans',
  category: 'relationships',
  title: { en: "Estimated marginal trends", ja: "推定周辺傾向" },
  terms: { en: ["estimated trends","marginal slopes","simple slopes","interaction","continuous predictor"], ja: ["推定傾向","周辺傾斜","単純傾斜","交互作用","連続予測変数"] },
  fits: true,
  overloads: [
    { id: 'sig-01', label: { en: 'Single grid', ja: '単一グリッド' }, models: { fit: ['lm','aov','glm','manova','lmer','glmer','clm','clmm','polr','coxph','coxme','emmprep'] }, columns: { specs: 'names','options.by': 'names','options.nuisance': 'names' }, columnKinds: { specs: { kind: 'terms' }, 'options.by': { kind: 'terms' }, 'options.nuisance': { kind: 'terms' } }, hidden: ['options.at','options.multLevs','options.counterfactuals','options.nesting'], example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' }, columns: { specs: ['treatment'] }, values: { 'options.var': 'time' } } },
    { id: 'sig-02', label: { en: 'Grid list', ja: 'グリッド一覧' }, models: { fit: ['lm','aov','glm','manova','lmer','glmer','clm','clmm','polr','coxph','coxme','emmprep'] }, hidden: ['options.at','options.multLevs','options.counterfactuals','options.nesting'], example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' }, values: { specs: 'pairwise ~ treatment', 'options.var': 'time' } } },
    { id: 'sig-03', label: { en: 'Single grid (explicit specs)', ja: '単一グリッド (変数を指定)' }, models: { fit: ['lm','aov','glm','manova','lmer','glmer','clm','clmm','polr','coxph','coxme','emmprep'] }, columns: { specs: 'names','options.by': 'names','options.nuisance': 'names' }, columnKinds: { specs: { kind: 'terms' }, 'options.by': { kind: 'terms' }, 'options.nuisance': { kind: 'terms' } }, hidden: ['options.at','options.multLevs','options.counterfactuals','options.nesting'], example: { data: { dataset: 'longitudinal-mixed' }, models: { fit: 'lmer' }, columns: { specs: ['treatment'] }, values: { 'options.var': 'time' } } }
  ],
};
