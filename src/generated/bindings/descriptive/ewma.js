// rStats.js ewma (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'ewma', area: 'descriptive', category: 'quality',
  title: { en: "Exponentially weighted moving average chart", ja: "指数加重移動平均管理図" },
  terms: { en: ["EWMA", "control chart", "process monitoring", "smoothing parameter", "control limits"], ja: ["EWMA", "管理図", "工程監視", "平滑化パラメータ", "管理限界"] },
  overloads: [{ id: 'sig-01', offered: { 'options.stdDev': ['MR', 'SD'] }, more: ['options.newdata'], columns: { data: 'values', 'options.newdata': 'values' }, example: { data: { dataset: 'basic-vectors' }, columns: { data: 'x' }, values: { 'options.center': 3.5, 'options.stdDev': 1.5, 'options.lambda': 0.2 } }}],
};
