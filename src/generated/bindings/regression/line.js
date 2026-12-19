// rStats.js line (rstats-ui metadata: regression-1.json).
export default {
  fn: 'line',
  area: 'regression',
  category: 'describe',
  title: { en: "Tukey resistant line", ja: "Tukey のロバスト直線" },
  terms: { en: ["Tukey line", "resistant line", "medians of thirds", "robust regression", "trend"], ja: ["Tukey直線", "ロバスト直線", "3分位の中央値", "ロバスト回帰", "傾向"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { x: 'dose', y: 'response' } } }],
};
