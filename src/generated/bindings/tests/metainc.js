// rStats.js metainc (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metainc',
  area: 'tests',
  category: 'meta-analysis',
  title: { en: "Meta-analysis of incidence rates", ja: "発生率のメタアナリシス" },
  terms: { en: ["meta-analysis", "incidence rate", "incidence rate ratio", "person time", "Mantel Haenszel"], ja: ["メタアナリシス", "発生率", "発生率比", "人時間", "Mantel–Haenszel"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { e1: 'values', t1: 'values', e2: 'values', t2: 'values', 'options.studlab': 'values' } }],
};
