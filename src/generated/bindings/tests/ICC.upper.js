// rStats.js ICC (rstats-ui metadata: tests-2.json).
export default {
  fn: 'ICC',
  area: 'tests',
  category: 'relationships',
  title: { en: "Intraclass correlations of Shrout and Fleiss", ja: "Shrout–Fleiss の級内相関係数" },
  terms: { en: ["intraclass correlation", "ICC", "Shrout Fleiss", "inter-rater reliability", "variance components"], ja: ["級内相関係数", "ICC", "Shrout–Fleiss", "評価者間信頼性", "分散成分"] },
  overloads: [{ id: 'sig-01', columns: { x: 'matrix' }, columnKinds: { x: { kind: 'ratings', min: 2 } }, example: { data: { dataset: 'rater-agreement' }, columns: { x: ['rater_a', 'rater_b', 'rater_c'] } }}],
};
