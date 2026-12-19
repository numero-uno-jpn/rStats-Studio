// rStats.js supsmu (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'supsmu',
  area: 'smoothing',
  category: 'models',
  title: { en: "Friedman's super smoother", ja: "Friedman のスーパー・スムーザー" },
  terms: { en: ["super smoother", "Friedman", "variable span", "cross-validation", "nonparametric regression"], ja: ["スーパー・スムーザー", "Friedman", "可変スパン", "交差検証", "ノンパラメトリック回帰"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', y: 'values', 'options.wt': 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { x: 'dose', y: 'response' }, values: { 'options.span': 'cv', 'options.bass': 1, 'options.periodic': false } } }],
};
