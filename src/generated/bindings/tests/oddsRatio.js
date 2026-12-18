// rStats.js oddsRatio (rstats-ui metadata: tests-3.json).
export default {
  fn: 'oddsRatio',
  area: 'tests',
  category: 'relationships',
  title: { en: "Odds ratio", ja: "オッズ比" },
  terms: { en: ["odds ratio", "2 by 2 table", "confidence interval", "independence", "contingency table"], ja: ["オッズ比", "2×2分割表", "信頼区間", "独立性", "分割表"] },
  overloads: [{ id: 'sig-01', columns: { table: 'matrix' }  , example: { data: { dataset: 'paired-test-agreement' }, columns: { table: ['after_positive', 'after_negative'] } }}],
};
