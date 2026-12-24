// rStats.js poissonTest (rstats-ui metadata: tests-3.json).
export default {
  fn: 'poissonTest',
  area: 'tests',
  category: 'compare',
  title: { en: "Exact Poisson rate test", ja: "正確 Poisson 率検定" },
  terms: { en: ["Poisson test", "event rate", "rate ratio", "exact test", "count data"], ja: ["Poisson検定", "イベント率", "率比", "正確検定", "カウントデータ"] },
  overloads: [{ id: 'sig-01'  , basic: ['options.r', 'options.T'], example: { values: { x: [14, 22], 'options.T': [100, 120], 'options.r': 1 } }}],
};
