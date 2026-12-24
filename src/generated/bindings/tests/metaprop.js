// rStats.js metaprop (rstats-ui metadata: tests-3.json).
export default {
  fn: 'metaprop', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis of single proportions", ja: "単一比率のメタアナリシス" },
  terms: { en: ["meta-analysis", "single proportion", "event rate", "proportion", "Freeman Tukey"], ja: ["メタアナリシス", "単一比率", "イベント率", "比率", "Freeman–Tukey"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { event: 'values', n: 'values', 'options.studlab': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { event: 'Treatment events', n: 'Treatment total' } }}],
};
