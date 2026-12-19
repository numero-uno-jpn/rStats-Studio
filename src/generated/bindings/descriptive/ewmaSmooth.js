// rStats.js ewmaSmooth (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'ewmaSmooth', area: 'descriptive', category: 'describe',
  title: { en: "Exponentially weighted moving average smoothing", ja: "指数加重移動平均平滑化" },
  terms: { en: ["EWMA smoothing", "exponential smoothing", "time series", "smoothing parameter", "weighted average"], ja: ["EWMA平滑化", "指数平滑化", "時系列", "平滑化パラメータ", "加重平均"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'basic-vectors' }, columns: { x: 'x', y: 'y' }, values: { 'options.lambda': 0.25 } }}],
};
