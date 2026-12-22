// rStats.js kappamFleiss (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kappamFleiss',
  area: 'tests',
  category: 'relationships',
  title: { en: "Fleiss' kappa for multiple raters", ja: "複数評価者の Fleiss の κ" },
  terms: { en: ["Fleiss kappa", "multiple raters", "inter-rater agreement", "Conger kappa", "reliability"], ja: ["Fleissのκ", "複数評価者", "評価者間一致", "Congerのκ", "信頼性"] },
  overloads: [{ id: 'sig-01', columns: { ratings: 'matrix' }, columnKinds: { ratings: { kind: 'raterCodes', min: 2, missing: 'leaveOut' } }, example: { data: { dataset: 'rater-agreement' }, columns: { ratings: ['rater_a', 'rater_b', 'rater_c'] } }}],
};
