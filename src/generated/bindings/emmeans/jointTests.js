// rStats.js jointTests (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'jointTests',
  area: 'emmeans',
  category: 'compare',
  title: { en: "Joint tests of model terms", ja: "モデル項の同時検定" },
  terms: { en: ["joint tests","model terms","interaction effects","estimated marginal means","Wald tests"], ja: ["同時検定","モデル項","交互作用効果","推定周辺平均","Wald検定"] },
  overloads: [{"id":"sig-01", more: ['options.df', 'options.sigma'],"models":{"fit":["lm","aov","glm","manova","lmer","glmer","clm","clmm","polr","coxph","coxme","emmprep","refGrid","emmeans","emtrends","contrast","pairs","regrid"]},"columns":{"options.by":"names","options.nuisance":"names"},"columnKinds":{"options.by":{"kind":"terms"},"options.nuisance":{"kind":"terms"}},"hidden":["options.at","options.multLevs","options.counterfactuals","options.nesting"], example: {"data":{"sample":"palmer-penguins"},"models":{"fit":"lm"}}}],
};
