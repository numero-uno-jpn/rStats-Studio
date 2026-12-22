// rStats.js kendallW (rstats-ui metadata: tests-2.json).
export default {
  fn: 'kendallW',
  area: 'tests',
  category: 'relationships',
  title: { en: "Kendall's coefficient of concordance", ja: "Kendall の一致係数 W" },
  terms: { en: ["Kendall W", "coefficient of concordance", "multiple raters", "rank agreement", "reliability"], ja: ["KendallのW", "一致係数", "複数評価者", "順位一致", "信頼性"] },
  overloads: [{ id: 'sig-01', columns: { ratings: 'matrix' }, columnKinds: { ratings: { kind: 'ratings', min: 2 } }, example: { data: { dataset: 'rater-agreement' }, columns: { ratings: ['rater_a', 'rater_b', 'rater_c'] } }}],
};
