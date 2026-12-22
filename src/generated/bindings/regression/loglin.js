// rStats.js loglin (rstats-ui metadata: regression-1.json).
export default {
  fn: 'loglin',
  area: 'regression',
  category: 'models',
  title: { en: "Iterative proportional fitting for a contingency table", ja: "分割表の反復比例フィッティング" },
  terms: { en: ["log-linear model", "iterative proportional fitting", "contingency table", "margins", "Haberman"], ja: ["対数線形モデル", "反復比例フィッティング", "分割表", "周辺度数", "Haberman"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }, columnKinds: { table: { kind: 'counts', min: 2, missing: 'stop' } }, example: { data: { dataset: 'independent-proportion-table' }, columns: { table: ['events', 'non_events'] }, values: { margin: [[1], [2]] } } }],
};
