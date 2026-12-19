// rStats.js caCoord (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'caCoord',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Coordinates from correspondence analysis", ja: "対応分析の座標" },
  terms: { en: ["correspondence analysis", "row map", "column map", "principal coordinates", "scaling"], ja: ["対応分析", "行マップ", "列マップ", "主座標", "尺度化"] },
  overloads: [{ id: 'sig-01', models: { result: ['ca'] }, example: { data: { dataset: 'independent-proportion-table' }, models: { result: 'ca' }, values: { 'options.dim': [1], 'options.rows': true, 'options.cols': true } } }],
};
