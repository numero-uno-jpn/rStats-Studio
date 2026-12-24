// rStats.js rmaMh (rstats-ui metadata: tests-4.json).
export default {
  fn: 'rmaMh', area: 'tests', category: 'meta-analysis',
  title: { en: "Mantel–Haenszel meta-analysis", ja: "Mantel–Haenszel メタアナリシス" },
  terms: { en: ["Mantel Haenszel", "meta-analysis", "odds ratio", "risk ratio", "risk difference", "incidence rate ratio"], ja: ["Mantel–Haenszel", "メタアナリシス", "オッズ比", "リスク比", "リスク差", "発生率比"] },
  fits: true,
  overloads: [{ id: 'sig-01', more: ['options.n1i', 'options.n2i'], columns: { 'options.ai': 'values', 'options.bi': 'values', 'options.ci': 'values', 'options.di': 'values', 'options.n1i': 'values', 'options.n2i': 'values', 'options.x1i': 'values', 'options.t1i': 'values', 'options.x2i': 'values', 'options.t2i': 'values', 'options.slab': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { 'options.ai': 'Treatment events', 'options.bi': 'Treatment non-events', 'options.ci': 'Control events', 'options.di': 'Control non-events' }, values: { 'options.measure': 'OR' } }}],
};
