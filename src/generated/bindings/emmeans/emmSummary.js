// rStats.js emmSummary (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'emmSummary',
  area: 'emmeans',
  category: 'describe',
  title: { en: "Summary of estimated marginal means", ja: "推定周辺平均の要約" },
  terms: { en: ["estimated marginal means","summary","standard errors","confidence intervals","hypothesis tests"], ja: ["推定周辺平均","要約","標準誤差","信頼区間","仮説検定"] },
  overloads: [{"id":"sig-01", more: ['options.df', 'options.sigma', 'options.null', 'options.side', 'options.delta'],"models":{"grid":["refGrid","emmeans","emtrends","contrast","pairs","regrid"]},"columns":{"options.by":"names"},"columnKinds":{"options.by":{"kind":"terms"}}, example: {"data":{"sample":"palmer-penguins"},"models":{"grid":"emmeans"},"values":{"options.level":0.95}}}],
};
