// rStats.js findInterval (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'findInterval', area: 'descriptive', category: 'describe',
  title: { en: "Find interval indices", ja: "区間番号の検索" },
  terms: { en: ["findInterval", "interval index", "break points", "binning", "ordered boundaries"], ja: ["findInterval", "区間番号", "境界値", "ビニング", "順序付き境界"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { vec: [3000, 4000, 5000, 6000, 7000] } }}],
};
