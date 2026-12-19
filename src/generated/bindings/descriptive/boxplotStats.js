// rStats.js boxplotStats (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'boxplotStats', area: 'descriptive', category: 'describe',
  title: { en: "Boxplot summary statistics", ja: "箱ひげ図の要約統計量" },
  terms: { en: ["boxplot", "five-number summary", "hinges", "outliers", "notches"], ja: ["箱ひげ図", "五数要約", "ヒンジ", "外れ値", "ノッチ"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } }}],
};
