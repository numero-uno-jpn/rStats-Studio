// rStats.js mean (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'mean', area: 'descriptive', category: 'describe',
  title: { en: "Arithmetic mean", ja: "算術平均" },
  terms: { en: ["mean", "arithmetic average", "trimmed mean", "central tendency", "location"], ja: ["平均", "算術平均", "トリム平均", "代表値", "位置"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { 'options.trim': 0.1, 'options.naRm': true } }}],
};
