// rStats.js cumsum (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'cumsum', area: 'descriptive', category: 'describe',
  title: { en: "Cumulative sum", ja: "累積和" },
  terms: { en: ["cumulative sum","running total","sequence"], ja: ["累積和","逐次合計","数列"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
