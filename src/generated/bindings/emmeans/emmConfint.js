// rStats.js emmConfint (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'emmConfint',
  area: 'emmeans',
  category: 'describe',
  title: { en: "Confidence intervals for estimated marginal means", ja: "推定周辺平均の信頼区間" },
  terms: { en: ["estimated marginal means","confidence intervals","marginal means","confidence level","multiple comparisons"], ja: ["推定周辺平均","信頼区間","調整平均","信頼水準","多重比較"] },
  overloads: [{"id":"sig-01", /* Whatever crossAdjust is, the limits stay the same (rStats.js 1.47.0 to 1.49.2). */ "hidden":["options.crossAdjust"], more: ['options.df', 'options.sigma', 'options.null', 'options.side', 'options.delta'],"models":{"grid":["refGrid","emmeans","emtrends","contrast","pairs","regrid"]},"columns":{"options.by":"names"},"columnKinds":{"options.by":{"kind":"terms"}}, example: {"data":{"sample":"palmer-penguins"},"models":{"grid":"emmeans"},"values":{"options.level":0.95}}}],
};
