// rStats.js free1way (rstats-ui metadata: tests-2.json).
export default {
  fn: 'free1way',
  area: 'tests',
  category: 'compare',
  title: { en: "Semiparametric one-way model", ja: "セミパラメトリック一元配置モデル" },
  terms: { en: ["semiparametric", "one-way layout", "group comparison", "empirical likelihood", "shift model", "free1way"], ja: ["セミパラメトリック", "一元配置", "群間比較", "経験尤度", "位置シフトモデル"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { yIn: 'values', groups: 'values', 'options.blocks': 'values', 'options.event': 'values', 'options.weights': 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { yIn: 'body_mass_g', groups: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } }}],
};
