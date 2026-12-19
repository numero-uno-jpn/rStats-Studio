// rStats.js metabin (rstats-ui metadata: tests-2.json).
export default {
  fn: 'metabin', area: 'tests', category: 'meta-analysis',
  title: { en: "Meta-analysis of binary outcomes", ja: "二値アウトカムのメタアナリシス" },
  terms: { en: ["meta-analysis", "binary outcomes", "risk ratio", "odds ratio", "risk difference", "Mantel Haenszel"], ja: ["メタアナリシス", "二値アウトカム", "リスク比", "オッズ比", "リスク差", "Mantel–Haenszel"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { e1: 'values', n1: 'values', e2: 'values', n2: 'values', 'options.studlab': 'values' }, example: { data: { builtin: 'meta-binary' }, columns: { e1: 'Treatment events', n1: 'Treatment total', e2: 'Control events', n2: 'Control total', 'options.studlab': 'Study' } } }],
};
