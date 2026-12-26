// rStats.js qvcalc (rstats-ui metadata: regression-1.json).
export default {
  fn: 'qvcalc',
  area: 'regression',
  category: 'models',
  title: { en: "Quasi-variances for factor effects", ja: "因子効果の準分散" },
  terms: { en: ["quasi variances", "factor effects", "pairwise contrasts", "Bradley Terry", "Firth"], ja: ["準分散", "因子効果", "ペア対比", "Bradley–Terry", "Firth"] },
  fits: true,
  overloads: [{ id: 'sig-01', models: { object: ['btAbilities'] }, example: { data: { dataset: 'paired-comparisons' }, models: { object: 'btAbilities' } } }],
};
