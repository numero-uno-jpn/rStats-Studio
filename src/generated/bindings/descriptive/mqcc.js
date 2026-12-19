// rStats.js mqcc (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'mqcc', area: 'descriptive', category: 'quality',
  title: { en: "Hotelling T-squared multivariate control chart", ja: "Hotelling の T 二乗多変量管理図" },
  terms: { en: ["Hotelling T squared", "multivariate control chart", "process monitoring", "phase I", "phase II"], ja: ["HotellingのT二乗", "多変量管理図", "工程監視", "フェーズI", "フェーズII"] },
  overloads: [{ id: 'sig-01', columns: { data: 'matrix', 'options.newdata': 'matrix' }, example: { values: { data: [[10.1, 20.0, 5.1], [9.9, 19.8, 4.9], [10.2, 20.1, 5.0], [10.4, 20.3, 5.2], [9.8, 19.9, 4.8], [10.3, 20.2, 5.1], [9.7, 19.7, 4.9], [10.5, 20.4, 5.3], [10.0, 20.0, 5.0], [10.2, 20.1, 5.1]], 'options.type': 'T2.single' } }}],
};
