// rStats.js table (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'table', area: 'descriptive', category: 'describe',
  title: { en: "Frequency table of distinct values", ja: "異なる値の度数表" },
  terms: { en: ["frequency table", "counts", "categorical values", "distinct values", "missing values"], ja: ["度数表", "度数", "カテゴリ値", "異なる値", "欠測値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'student-performance' }, columns: { x: 'goout' } } }],
};
