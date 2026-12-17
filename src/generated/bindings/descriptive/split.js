// rStats.js split (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'split',
  area: 'descriptive',
  category: 'describe',
  title: { en: "Split data into groups", ja: "データの群分割" },
  terms: { en: ["split", "grouping", "partition data", "data frames", "factor levels"], ja: ["split", "群分け", "データ分割", "データフレーム", "因子水準"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Split a data frame', ja: 'データフレームを分割' }, columns: { f: 'values' } },
    { id: 'sig-02', label: { en: 'Split a numeric vector', ja: '数値ベクトルを分割' }, columns: { f: 'values' } },
    { id: 'sig-03', label: { en: 'Split a vector', ja: 'ベクトルを分割' }, columns: { f: 'values' } },
  ],
};
