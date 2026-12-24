// rStats.js mad (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'mad', area: 'descriptive', category: 'describe',
  title: { en: "Median absolute deviation", ja: "中央絶対偏差" },
  terms: { en: ["median absolute deviation", "MAD", "robust scale", "dispersion", "outliers"], ja: ["中央絶対偏差", "MAD", "ロバスト尺度", "散らばり", "外れ値"] },
  overloads: [{ id: 'sig-01', more: ['options.low', 'options.high'], columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.naRm': true } }}],
};
