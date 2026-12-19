// rStats.js medianChart (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'medianChart', area: 'descriptive', category: 'quality',
  title: { en: "Median and range control chart", ja: "中央値・範囲管理図" },
  terms: { en: ["median chart", "Me R chart", "subgroup monitoring", "control limits", "JIS factors"], ja: ["中央値管理図", "Me-R管理図", "群監視", "管理限界", "JIS係数"] },
  overloads: [{ id: 'sig-01', columns: { values: 'values', groups: 'values' }, example: { data: { dataset: 'dose-response' }, columns: { values: 'response', groups: 'dose' }, levels: { dose: [0, 1, 2, 3] } }}],
};
