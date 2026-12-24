// rStats.js lowess (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'lowess', area: 'descriptive', category: 'describe',
  title: { en: "LOWESS smoothing", ja: "LOWESS 平滑化" },
  terms: { en: ["LOWESS", "locally weighted regression", "smoothing", "nonparametric regression", "trend"], ja: ["LOWESS", "局所重み付き回帰", "平滑化", "ノンパラメトリック回帰", "傾向"] },
  overloads: [{ id: 'sig-01', more: ['options.delta'], columns: { x: 'values', y: 'values' }, example: { data: { sample: 'iris' }, columns: { x: 'sepal.length', y: 'sepal.width' } }}],
};
