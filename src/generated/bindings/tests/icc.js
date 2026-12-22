// rStats.js icc (rstats-ui metadata: tests-2.json).
export default {
  fn: 'icc',
  area: 'tests',
  category: 'relationships',
  title: { en: "Intraclass correlation coefficient", ja: "級内相関係数 (ICC)" },
  terms: { en: ["intraclass correlation", "ICC", "inter-rater reliability", "agreement", "consistency"], ja: ["級内相関係数", "ICC", "評価者間信頼性", "一致", "一貫性"] },
  overloads: [{ id: 'sig-01', columns: { ratings: 'matrix' }, columnKinds: { ratings: { kind: 'ratings', min: 2, missing: 'leaveOut' } }, example: { data: { dataset: 'rater-agreement' }, columns: { ratings: ['rater_a', 'rater_b', 'rater_c'] } } }],
};
