// rStats.js williamsTest (rstats-ui metadata: tests-5.json).
export default {
  fn: 'williamsTest', area: 'tests', category: 'compare',
  title: { en: "Williams step-down trend test", ja: "Williams のステップダウン傾向検定" },
  terms: { en: ["Williams test", "dose response", "step-down trend", "control group", "isotonic regression"], ja: ["Williams検定", "用量反応", "ステップダウン傾向", "対照群", "アイソトニック回帰"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values', g: 'values' }, example: { data: { dataset: 'dose-response' }, columns: { x: 'response', g: 'dose' }, levels: { dose: [0, 1, 2, 3] } }}],
};
