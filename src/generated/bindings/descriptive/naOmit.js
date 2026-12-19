// rStats.js naOmit (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'naOmit', area: 'descriptive', category: 'describe',
  title: { en: "Omit missing values or rows", ja: "欠測値または欠測行の除去" },
  terms: { en: ["missing values", "NA omit", "complete observations", "data cleaning", "missing data"], ja: ["欠測値", "NA除去", "完全観測", "データクリーニング", "欠測データ"] },
  overloads: [
    { id: 'sig-01', label: { en: 'Numeric vector', ja: '数値ベクトル' }, columns: { x: 'values' }, example: { values: { x: [1, 2, null, 4, null, 6] } } },
    { id: 'sig-02', label: { en: 'Categorical vector', ja: 'カテゴリベクトル' }, columns: { x: 'values' }, example: { values: { x: ['A', null, 'B', 'A', null, 'C'] } } },
  ],
};
