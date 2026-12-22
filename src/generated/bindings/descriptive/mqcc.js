// rStats.js mqcc (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'mqcc', area: 'descriptive', category: 'quality',
  title: { en: "Hotelling T-squared multivariate control chart", ja: "Hotelling の T 二乗多変量管理図" },
  terms: { en: ["Hotelling T squared", "multivariate control chart", "process monitoring", "phase I", "phase II"], ja: ["HotellingのT二乗", "多変量管理図", "工程監視", "フェーズI", "フェーズII"] },
  overloads: [{ id: 'sig-01', columns: { data: 'matrix', 'options.newdata': 'matrix' }, columnKinds: { data: { kind: 'variables', missing: 'leaveOut' }, 'options.newdata': { kind: 'variables' } }, example: { data: { dataset: 'basic-vectors' }, columns: { data: ['x', 'y', 'weight'] }, values: { 'options.type': 'T2.single' } }}],
};
