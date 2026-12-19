// rStats.js ar (rstats-ui metadata: timeseries-1.json).
export default {
  fn: 'ar',
  area: 'timeseries',
  category: 'time-series',
  title: { en: "Autoregressive model selected by AIC", ja: "AIC による自己回帰モデル選択" },
  terms: { en: ["autoregressive model", "AR process", "Yule Walker", "Burg", "AIC order selection"], ja: ["自己回帰モデル", "AR過程", "Yule–Walker", "Burg", "AIC次数選択"] },
  fits: true,
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { builtin: 'arima' }, columns: { x: 'Value' }, values: { 'options.method': 'yule-walker', 'options.orderMax': 10, 'options.aic': true, 'options.demean': true } } }],
};
