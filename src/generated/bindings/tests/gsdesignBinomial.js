// rStats.js gsdesignBinomial (rstats-ui metadata: tests-2.json).
export default {
  fn: 'gsdesignBinomial',
  area: 'tests',
  category: 'compare',
  title: { en: "Group sequential design for two proportions", ja: "2 比率比較の群逐次デザイン" },
  terms: { en: ["group sequential design", "two proportions", "binomial", "efficacy boundary", "futility boundary"], ja: ["群逐次デザイン", "2比率", "二項分布", "有効中止境界", "無益性中止境界"] },
  overloads: [{ id: 'sig-01', example: { values: { ifrac: [0.5, 0.75, 1], pC: 0.3, pE: 0.45 } } }],
};
