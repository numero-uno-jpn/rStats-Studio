// rStats.js fivenum (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'fivenum', area: 'descriptive', category: 'describe',
  title: { en: "Tukey five-number summary", ja: "Tukey の五数要約" },
  terms: { en: ["five-number summary","Tukey hinges","minimum","median","maximum"], ja: ["五数要約","Tukeyヒンジ","最小値","中央値","最大値"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' } } }],
};
