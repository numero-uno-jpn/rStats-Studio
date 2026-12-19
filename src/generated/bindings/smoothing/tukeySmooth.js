// rStats.js tukeySmooth (rstats-ui metadata: smoothing-1.json).
export default {
  fn: 'tukeySmooth',
  area: 'smoothing',
  category: 'models',
  title: { en: "Tukey running-median smoothers", ja: "Tukey の移動中央値平滑化" },
  terms: { en: ["Tukey smooth", "running medians", "3RS3R", "twicing", "end rules"], ja: ["Tukey平滑化", "移動中央値", "3RS3R", "twicing", "端点規則"] },
  overloads: [{ id: 'sig-01', columns: { x: 'values' }, example: { data: { dataset: 'monthly-seasonal-outliers' }, columns: { x: 'value' }, values: { 'options.kind': '3RS3R', 'options.twiceit': true, 'options.endrule': 'Tukey', 'options.doEnds': true } } }],
};
