// rStats.js refGrid (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'refGrid',
  area: 'emmeans',
  category: 'models',
  title: { en: "Reference grid of a fitted model", ja: "当てはめモデルの参照グリッド" },
  terms: { en: ["reference grid","estimated marginal means","factor combinations","covariate reduction","marginal means"], ja: ["参照グリッド","推定周辺平均","因子の組合せ","共変量の縮約","調整平均"] },
  fits: true,
  overloads: [{"id":"sig-01", more: ['options.df', 'options.sigma'],"models":{"fit":["lm","aov","glm","manova","lmer","glmer","clm","clmm","polr","coxph","coxme","emmprep"]},"columns":{"options.nuisance":"names"},"columnKinds":{"options.nuisance":{"kind":"terms"}},"hidden":["options.at","options.multLevs","options.counterfactuals","options.nesting"], example: {"data":{"sample":"palmer-penguins"},"models":{"fit":"lm"}}}],
};
