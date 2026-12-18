// rStats.js ph2single (rstats-ui metadata: tests-3.json).
export default {
  fn: 'ph2single',
  area: 'tests',
  category: 'compare',
  title: { en: "Single-stage phase II design", ja: "第 II 相単段階デザイン" },
  terms: { en: ["phase II trial", "single-stage design", "exact binomial", "response rate", "clinical trial"], ja: ["第II相試験", "単段階デザイン", "正確二項", "奏効率", "臨床試験"] },
  overloads: [{ id: 'sig-01'  , example: { values: { pu: 0.1, pa: 0.3, ep1: 0.05, ep2: 0.2, 'options.nsoln': 3, 'options.nmax': 60 } }}],
};
