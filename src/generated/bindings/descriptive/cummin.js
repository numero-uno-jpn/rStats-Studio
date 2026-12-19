// rStats.js cummin (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cummin', area: 'descriptive', category: 'describe',
  title: { en: "Cumulative minimum", ja: "累積最小値" },
  terms: { en: ["cumulative minimum","running minimum","sequence"], ja: ["累積最小値","逐次最小","数列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
