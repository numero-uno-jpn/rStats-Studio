// rStats.js qcc (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'qcc', area: 'descriptive', category: 'quality',
  title: { en: "Shewhart control chart", ja: "Shewhart 管理図" },
  terms: { en: ["qcc", "Shewhart chart", "control limits", "process monitoring", "xbar chart", "p chart"], ja: ["qcc", "Shewhart管理図", "管理限界", "工程監視", "xbar管理図", "p管理図"] },
  fits: true,
  overloads: [
    { id: 'sig-01', offered: { 'options.type': ['xbar.one', 'p', 'np', 'c', 'u', 'g'], 'options.stdDev': ['MR', 'SD'] }, more: ['options.newdata', 'options.confidenceLevel', 'options.k'], label: { en: 'One value per group', ja: '群ごとに 1 つの値' }, columns: { data: 'values', 'options.newdata': 'values', 'options.sizes': 'values', 'options.labels': 'values', 'options.newlabels': 'values' }, example: { data: { dataset: 'basic-vectors' }, columns: { data: 'x' }, values: { 'options.type': 'xbar.one' } } },
    { id: 'sig-01', key: 'subgroups', offered: { 'options.type': ['xbar', 'R', 'S'], 'options.stdDev': ['UWAVE-R', 'UWAVE-SD', 'MVLUE-R', 'MVLUE-SD', 'RMSDF'] }, more: ['options.newdata', 'options.confidenceLevel', 'options.k'], label: { en: 'Subgroup measurements', ja: 'サブグループの測定値' }, columns: { data: 'matrix' }, columnKinds: { data: { kind: 'subgroups', min: 2 } }, example: { data: { dataset: 'basic-vectors' }, columns: { data: ['x', 'y', 'weight'] }, values: { 'options.type': 'xbar' } } },
  ],
};
