// rStats.js classIntervals (rstats-ui metadata: multivariate-1.json).
export default {
  fn: 'classIntervals',
  area: 'multivariate',
  category: 'multivariate',
  title: { en: "Class intervals for choropleth mapping", ja: "階級区分地図用の階級境界" },
  terms: { en: ["class intervals", "choropleth map", "quantile breaks", "Jenks", "equal intervals"], ja: ["階級区分", "階級区分地図", "分位点境界", "Jenks", "等間隔"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { sample: 'iris' }, columns: { x: 'petal length' }, values: { n: 4, 'options.style': 'quantile' } } }],
};
