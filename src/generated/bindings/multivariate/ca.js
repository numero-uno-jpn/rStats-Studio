// rStats.js ca (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'ca',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Simple correspondence analysis", ja: "単純対応分析" },
  terms: { en: ["correspondence analysis", "contingency table", "row coordinates", "column coordinates", "inertia"], ja: ["対応分析", "分割表", "行座標", "列座標", "慣性"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { input: 'matrix' }, columnKinds: { input: { kind: 'counts', min: 2, missing: 'stop' } }, example: { data: { dataset: 'independent-proportion-table' }, columns: { input: ['events', 'non_events'] }, values: { 'options.nd': 1 } } }],
};
