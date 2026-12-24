// rStats.js selectionDesign (rstats-ui metadata: tests-4.json).
export default {
  fn: 'selectionDesign', area: 'tests', category: 'compare',
  title: { en: "Randomized phase II selection design", ja: "無作為化第 II 相選択デザイン" },
  terms: { en: ["phase II", "selection design", "multiple arms", "best arm", "response rate"], ja: ["第II相", "選択デザイン", "複数群", "最良群", "奏効率"] },
  overloads: [{ id: 'sig-01', basic: ['options.probability'], example: { values: { 'options.p': 0.2, 'options.D': 0.15, 'options.k': 3, 'options.n': 30 } }}],
};
