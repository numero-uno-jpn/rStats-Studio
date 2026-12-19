// rStats.js jonckheereTest (rstats-ui metadata: tests-2.json).
export default {
  fn: 'jonckheereTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Jonckheere–Terpstra test", ja: "Jonckheere–Terpstra 検定" },
  terms: { en: ["Jonckheere Terpstra", "ordered alternatives", "trend test", "group comparison", "nonparametric"], ja: ["Jonckheere–Terpstra", "順序対立仮説", "傾向検定", "群間比較", "ノンパラメトリック"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g', g: 'species' }, levels: { species: ['Adelie', 'Chinstrap', 'Gentoo'] } } }],
};
