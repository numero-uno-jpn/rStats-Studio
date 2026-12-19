// rStats.js smoothEnds (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'smoothEnds',
  area: 'smoothing',
  category: 'models',
  title: { en: "Smooth endpoints of a running-median series", ja: "移動中央値系列の端点平滑化" },
  terms: { en: ["running median", "endpoint smoothing", "Tukey end rule", "median windows", "time series"], ja: ["移動中央値", "端点平滑化", "Tukey端点規則", "中央値窓", "時系列"] },
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { dataset: 'running-median-endpoints' }, columns: { y: 'median' }, values: { k: 3 } } }],
};
