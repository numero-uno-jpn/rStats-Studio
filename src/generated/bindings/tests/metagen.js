// rStats.js metagen (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metagen',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Generic inverse-variance meta-analysis", ja: "一般逆分散法によるメタアナリシス" },
  terms: { en: ["meta-analysis", "inverse variance", "effect estimates", "standard errors", "random effects", "heterogeneity"], ja: ["メタアナリシス", "逆分散法", "効果量", "標準誤差", "変量効果", "異質性"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { TE: 'values', seTE: 'values', 'options.studlab': 'values' }, example: { data: { sample: 'meta-analysis' }, columns: { TE: 'log_odds_ratio_cc', seTE: 'standard_error_cc', 'options.studlab': 'study_id' } } }],
};
