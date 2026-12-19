// rStats.js pbirthday (rstats-ui metadata: distributions-1.json).
export default {
  fn: 'pbirthday', area: 'distributions', category: 'describe',
  title: { en: "Birthday problem probability", ja: "誕生日問題の確率" },
  terms: { en: ["birthday problem","collision probability","coincident birthdays","number of people","occupancy problem"], ja: ["誕生日問題","一致確率","同じ誕生日","人数","占有問題"] },
  overloads: [{ id: 'sig-01', example: { values: { n: 23, 'options.classes': 365, 'options.coincident': 2 } } }],
};
