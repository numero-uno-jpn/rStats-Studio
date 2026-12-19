// rStats.js qccGroups (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qccGroups', area: 'descriptive', category: 'quality',
  title: { en: "Group observations into quality-control samples", ja: "品質管理標本への観測値のグループ化" },
  terms: { en: ["qcc", "subgroups", "sample identifiers", "quality control", "group observations"], ja: ["qcc", "サブグループ", "標本識別子", "品質管理", "観測値の群分け"] },
  overloads: [{ id: 'sig-01', example: { values: { data: [10.1, 9.8, 10.2, 10.4, 9.9, 10.3, 9.7, 10.5], sample: ['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C'] } }}],
};
