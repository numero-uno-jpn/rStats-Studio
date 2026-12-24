// rStats.js rmaPeto (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rmaPeto', area: 'tests', category: 'meta-analysis',
  title: { en: "Peto equal-effects meta-analysis", ja: "Peto 等効果メタアナリシス" },
  terms: { en: ["Peto method", "meta-analysis", "odds ratio", "observed expected", "2x2 tables"], ja: ["Peto法", "メタアナリシス", "オッズ比", "観測期待差", "2×2表"] },
  fits: true,
  overloads: [{ id: 'sig-01', more: ['options.n1i', 'options.n2i'], columns: { 'options.ai': 'values', 'options.bi': 'values', 'options.ci': 'values', 'options.di': 'values', 'options.n1i': 'values', 'options.n2i': 'values', 'options.slab': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { 'options.ai': 'Treatment events', 'options.bi': 'Treatment non-events', 'options.ci': 'Control events', 'options.di': 'Control non-events' } }}],
};
