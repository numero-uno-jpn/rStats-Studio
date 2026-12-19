// rStats.js paretoChart (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'paretoChart', area: 'descriptive', category: 'quality',
  title: { en: "Pareto chart data", ja: "パレート図のデータ" },
  terms: { en: ["Pareto chart", "frequency", "cumulative percentage", "quality control", "defect categories"], ja: ["パレート図", "度数", "累積百分率", "品質管理", "不良カテゴリ"] },
  overloads: [{ id: 'sig-01', columns: { data: 'values', names: 'values' }, example: { data: { dataset: 'basic-vectors' }, columns: { data: 'n', names: 'category' } }}],
};
