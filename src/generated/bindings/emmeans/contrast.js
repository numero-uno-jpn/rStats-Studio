// rStats.js contrast (rstats-ui metadata: emmeans-1.json).
export default {
  fn: 'contrast',
  area: 'emmeans',
  category: 'compare',
  title: { en: "Contrasts of estimated marginal means", ja: "推定周辺平均の対比" },
  terms: { en: ["estimated marginal means","contrasts","pairwise comparisons","multiple comparisons","treatment versus control"], ja: ["推定周辺平均","対比","ペアごとの比較","多重比較","処置群と対照群"] },
  fits: true,
  overloads: [{"id":"sig-01","models":{"grid":["refGrid","emmeans","emtrends","contrast","pairs","regrid"]},"columns":{"options.by":"names","options.simple":"names"},"columnKinds":{"options.by":{"kind":"terms"},"options.simple":{"kind":"terms"}}, example: {"data":{"sample":"palmer-penguins"},"models":{"grid":"emmeans"},"values":{"method":"pairwise"}}}],
};
