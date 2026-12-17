// rStats.js qccGroups (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qccGroups',
  area: 'descriptive',
  category: 'quality',
  title: { en: "Group observations for quality control charts", ja: "品質管理図用の観測群の作成" },
  terms: { en: ["qcc", "subgroups", "group observations", "sample identifier", "control chart"], ja: ["qcc", "サブグループ", "観測の群分け", "サンプル識別子", "管理図"] },
  overloads: [{ id: 'sig-01', columns: { data: 'values', sample: 'values' } }],
};
