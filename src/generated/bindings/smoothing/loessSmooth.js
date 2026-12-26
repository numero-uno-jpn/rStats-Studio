// rStats.js loessSmooth (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'loessSmooth',
  area: 'smoothing',
  category: 'models',
  title: { en: "LOESS smoothing curve on a regular grid", ja: "等間隔格子上の LOESS 平滑曲線" },
  terms: { en: ["LOESS smoothing", "scatter smooth", "local regression", "robust smoothing", "trend curve"], ja: ["LOESS平滑化", "散布図平滑", "局所回帰", "ロバスト平滑化", "トレンド曲線"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { sample: 'iris' }, columns: { x: 'sepal length', y: 'sepal width' }, values: { 'options.span': 0.75, 'options.degree': 2, 'options.family': 'gaussian' } } }],
};
