// rStats.js range (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'range', area: 'descriptive', category: 'describe',
  title: { en: "Range of numeric values", ja: "数値の範囲" },
  terms: { en: ["range", "minimum", "maximum", "spread", "missing values"], ja: ["範囲", "最小値", "最大値", "散らばり", "欠測値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } }}],
};
