// rStats.js runmed (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'runmed',
  area: 'smoothing',
  category: 'models',
  title: { en: "Running median smoother", ja: "移動中央値平滑化" },
  terms: { en: ["running median", "median filter", "robust smoothing", "Tukey end rules", "time series"], ja: ["移動中央値", "中央値フィルター", "ロバスト平滑化", "Tukey端点規則", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'running-median-endpoints' }, columns: { x: 'raw' }, values: { k: 3, 'options.endrule': 'keep' } } }],
};
