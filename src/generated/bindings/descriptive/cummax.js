// rStats.js cummax (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cummax', area: 'descriptive', category: 'describe',
  title: { en: "Cumulative maximum", ja: "累積最大値" },
  terms: { en: ["cumulative maximum","running maximum","sequence"], ja: ["累積最大値","逐次最大","数列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
