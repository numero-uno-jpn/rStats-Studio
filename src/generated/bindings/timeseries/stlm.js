// rStats.js stlm (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'stlm',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "STL decomposition with a model for the adjusted series", ja: "季節調整系列モデルを伴う STL 分解" },
  terms: { en: ["STL model", "seasonally adjusted series", "ETS", "ARIMA", "forecast"], ja: ["STLモデル", "季節調整系列", "ETS", "ARIMA", "forecast"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { y: 'values' }, example: { data: { builtin: 'tslm' }, columns: { y: 'Value' }, values: { 'options.frequency': 12, 'options.method': 'ets', 'options.etsModel': 'ZZZ', 'options.sWindow': 'periodic', 'options.robust': false } } }],
};
