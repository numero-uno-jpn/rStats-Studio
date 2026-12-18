// rStats.js qcc (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qcc', area: 'descriptive', category: 'quality',
  title: { en: "Shewhart control chart", ja: "Shewhart 管理図" },
  terms: { en: ["qcc", "Shewhart chart", "control limits", "process monitoring", "xbar chart", "p chart"], ja: ["qcc", "Shewhart管理図", "管理限界", "工程監視", "xbar管理図", "p管理図"] },
  fits: true,
  overloads: [
    { id: 'sig-01', label: { en: 'One value per group', ja: '群ごとに 1 つの値' }, columns: { data: 'values', 'options.newdata': 'values', 'options.sizes': 'values', 'options.labels': 'values', 'options.newlabels': 'values' }, example: { values: { data: [10.1, 9.8, 10.2, 10.4, 9.9, 10.3, 9.7, 10.5], 'options.type': 'xbar.one' } } },
    { id: 'sig-01', key: 'subgroups', label: { en: 'Subgroup measurements', ja: 'サブグループの測定値' }, columns: { data: 'matrix' }, example: { values: { data: [[10.1, 9.8, 10.2, 10.4], [9.9, 10.3, 9.7, 10.5], [10.0, 10.2, 9.9, 10.1], [9.8, 10.4, 10.0, 10.3]], 'options.type': 'xbar' } } },
  ],
};
