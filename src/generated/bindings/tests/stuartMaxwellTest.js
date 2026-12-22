// rStats.js stuartMaxwellTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'stuartMaxwellTest', area: 'tests', category: 'compare',
  title: { en: "Stuart–Maxwell test", ja: "Stuart–Maxwell 検定" },
  terms: { en: ["Stuart Maxwell test", "marginal homogeneity", "paired categories", "square table", "categorical data"], ja: ["Stuart–Maxwell検定", "周辺同質性", "対応のあるカテゴリ", "正方分割表", "カテゴリデータ"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }, columnKinds: { table: { kind: 'squareCounts', square: true, order: 'table', missing: 'stop' } }, example: { data: { dataset: 'paired-test-agreement' }, columns: { table: ['after_positive', 'after_negative'] } }}],
};
