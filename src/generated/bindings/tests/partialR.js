// rStats.js partialR (rstats-ui metadata: tests-3.json).
export default {
  fn: 'partialR',
  area: 'tests',
  category: 'relationships',
  title: { en: "Partial correlation", ja: "偏相関" },
  terms: { en: ["partial correlation", "controlled correlation", "multiple variables", "correlation matrix", "psych"], ja: ["偏相関", "制御相関", "多変数", "相関行列", "psych"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }  , example: { data: { dataset: 'rater-agreement' }, columns: { x: ['rater_a', 'rater_b', 'rater_c'] }, values: { i: 0, j: 1 } }}],
};
