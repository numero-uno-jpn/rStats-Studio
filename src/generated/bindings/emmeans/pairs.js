// rStats.js pairs (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'pairs',
  area: 'emmeans',
  category: 'compare',
  title: { en: "Pairwise comparisons of estimated marginal means", ja: "推定周辺平均のペア比較" },
  terms: { en: ["pairwise comparisons","estimated marginal means","Tukey adjustment","post hoc test","multiple comparisons"], ja: ["ペアごとの比較","推定周辺平均","Tukey調整","事後検定","多重比較"] },
  fits: true,
  overloads: [{"id":"sig-01","models":{"grid":["refGrid","emmeans","emtrends","contrast","pairs","regrid"]},"columns":{"options.by":"names"},"columnKinds":{"options.by":{"kind":"terms"}}, example: {"data":{"sample":"palmer-penguins"},"models":{"grid":"emmeans"}}}],
};
