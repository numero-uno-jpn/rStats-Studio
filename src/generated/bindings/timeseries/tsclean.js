// rStats.js tsclean (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'tsclean',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Clean a time series by interpolating missing values and replacing outliers", ja: "欠測補間と外れ値置換による時系列のクリーニング" },
  terms: { en: ["time-series cleaning", "missing-value interpolation", "outlier replacement", "robust STL", "forecast"], ja: ["時系列クリーニング", "欠測補間", "外れ値置換", "ロバストSTL", "forecast"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-seasonal-gaps' }, columns: { x: 'value' }, values: { 'options.frequency': 12, 'options.replaceMissing': true, 'options.iterate': 2 } } }],
};
