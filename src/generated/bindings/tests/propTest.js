// rStats.js propTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'propTest',
  area: 'tests',
  category: 'relationships',
  title: { en: "Test of equal or specified proportions", ja: "等比率または指定比率の検定" },
  terms: { en: ["proportion test", "binomial test", "success counts", "confidence interval", "multiple groups"], ja: ["比率検定", "二項検定", "成功数", "信頼区間", "複数群"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', n: 'values' } }],
};
