// rStats.js shirleyWilliamsTest (rstats-ui metadata: tests-4.json).
export default {
  fn: 'shirleyWilliamsTest', area: 'tests', category: 'compare',
  title: { en: "Shirley–Williams trend test", ja: "Shirley–Williams 傾向検定" },
  terms: { en: ["Shirley Williams", "Williams trend", "dose response", "control group", "nonparametric"], ja: ["Shirley–Williams", "Williams傾向検定", "用量反応", "対照群", "ノンパラメトリック"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { dataset: 'dose-response' }, columns: { x: 'response', g: 'dose' }, levels: { dose: [0, 1, 2, 3] } }}],
};
