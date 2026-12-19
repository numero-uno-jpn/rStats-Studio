// rStats.js quantile (rstats-ui metadata: descriptive-1.json).
export default {
  fn: 'quantile', area: 'descriptive', category: 'describe',
  title: { en: "Sample quantiles", ja: "標本分位点" },
  terms: { en: ["quantile", "percentile", "Hyndman Fan", "sample distribution", "quartiles"], ja: ["分位点", "パーセンタイル", "Hyndman–Fan", "標本分布", "四分位数"] },
  overloads: [
    { id: 'sig-01', label: { en: 'One probability', ja: '確率を 1 つ指定' }, columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { probs: 0.5 } } },
    { id: 'sig-02', label: { en: 'Several probabilities', ja: '複数の確率を指定' }, columns: { x: 'values' }, example: { data: { sample: 'palmer-penguins' }, columns: { x: 'body_mass_g' }, values: { probs: [0.25, 0.5, 0.75] } } },
  ],
};
