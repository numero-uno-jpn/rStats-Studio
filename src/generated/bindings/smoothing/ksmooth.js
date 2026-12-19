// rStats.js ksmooth (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'ksmooth',
  area: 'smoothing',
  category: 'models',
  title: { en: "Kernel regression smoothing", ja: "カーネル回帰平滑化" },
  terms: { en: ["kernel regression", "Nadaraya Watson", "nonparametric smoothing", "bandwidth", "local average"], ja: ["カーネル回帰", "Nadaraya–Watson", "ノンパラメトリック平滑化", "バンド幅", "局所平均"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'dose-response' }, columns: { x: 'dose', y: 'response' }, values: { 'options.kernel': 'normal', 'options.bandwidth': 1, 'options.nPoints': 100 } } }],
};
