// rStats.js countsToBinomial (rstats-ui metadata: regression-1.json).
export default {
  fn: 'countsToBinomial',
  area: 'regression',
  category: 'relationships',
  title: { en: "Convert pairwise win counts to binomial contests", ja: "対比較勝数表を二項コンテストに変換" },
  terms: { en: ["Bradley Terry", "pairwise comparisons", "win counts", "binomial data", "contest records"], ja: ["Bradley–Terry", "対比較", "勝数", "二項データ", "コンテスト記録"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix', levels: 'names' }, columnKinds: { table: { kind: 'squareCounts', square: true, order: 'table' }, levels: { kind: 'squareCounts', square: true, order: 'table' } }, example: { data: { dataset: 'paired-comparison-counts' }, columns: { table: ['a', 'b', 'c', 'd'], levels: ['a', 'b', 'c', 'd'] } } }],
};
