// rStats.js cut (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cut', area: 'descriptive', category: 'describe',
  title: { en: "Assign values to intervals", ja: "値の区間分類" },
  terms: { en: ["cut", "binning", "intervals", "break points", "categorical encoding"], ja: ["cut", "ビニング", "区間", "境界値", "カテゴリ化"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { breaks: [3000, 4000, 5000, 6000, 7000] } }}],
};
