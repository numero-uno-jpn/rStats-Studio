// rStats.js metapropGlmm (rstats-ui metadata: tests-3.json).
export default {
  fn: 'metapropGlmm', area: 'tests', category: 'meta-analysis',
  title: { en: "GLMM meta-analysis of single proportions", ja: "単一比率の GLMM メタアナリシス" },
  terms: { en: ["meta-analysis", "proportions", "GLMM", "random intercept", "binomial model"], ja: ["メタアナリシス", "比率", "GLMM", "ランダム切片", "二項モデル"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { event: 'values', n: 'values', 'options.studlab': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { event: 'Treatment events', n: 'Treatment total', 'options.studlab': 'Study' } }}],
};
