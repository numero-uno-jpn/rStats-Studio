// rStats.js emmTest (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'emmTest',
  area: 'emmeans',
  category: 'compare',
  title: { en: "Tests of estimated marginal means", ja: "推定周辺平均の検定" },
  terms: { en: ["estimated marginal means","Wald test","joint test","hypothesis test","degrees of freedom"], ja: ["推定周辺平均","Wald検定","同時検定","仮説検定","自由度"] },
  overloads: [{"id":"sig-01", more: ['options.df', 'options.sigma', 'options.null'],"models":{"grid":["refGrid","emmeans","emtrends","contrast","pairs","regrid"]},"columns":{"options.by":"names"},"columnKinds":{"options.by":{"kind":"terms"}}, example: {"data":{"sample":"palmer-penguins"},"models":{"grid":"emmeans"}}}],
};
