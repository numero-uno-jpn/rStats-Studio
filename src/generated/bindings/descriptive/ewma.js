// rStats.js ewma (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'ewma', area: 'descriptive', category: 'quality',
  title: { en: "Exponentially weighted moving average chart", ja: "指数加重移動平均管理図" },
  terms: { en: ["EWMA", "control chart", "process monitoring", "smoothing parameter", "control limits"], ja: ["EWMA", "管理図", "工程監視", "平滑化パラメータ", "管理限界"] },
  overloads: [{ id: 'sig-01', columns: { data: 'values', 'options.newdata': 'values' }, example: { values: { data: [10.1, 9.8, 10.2, 10.4, 9.9, 10.3, 9.7, 10.5], 'options.center': 10, 'options.stdDev': 1, 'options.lambda': 0.2 } }}],
};
