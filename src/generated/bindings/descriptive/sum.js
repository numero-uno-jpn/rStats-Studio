// rStats.js sum (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'sum', area: 'descriptive', category: 'describe',
  title: { en: "Sum of numeric values", ja: "数値の合計" },
  terms: { en: ["sum", "total", "numeric vector", "missing values", "aggregation"], ja: ["合計", "総和", "数値ベクトル", "欠測値", "集計"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } }}],
};
