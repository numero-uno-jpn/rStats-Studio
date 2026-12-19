// rStats.js tsoutliers (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'tsoutliers',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Detect and replace time-series outliers", ja: "時系列外れ値の検出と置換" },
  terms: { en: ["time-series outliers", "robust STL", "outlier detection", "interpolation", "forecast"], ja: ["時系列外れ値", "ロバストSTL", "外れ値検出", "補間", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-seasonal-outliers' }, columns: { x: 'value' }, values: { 'options.frequency': 12, 'options.iterate': 2 } } }],
};
