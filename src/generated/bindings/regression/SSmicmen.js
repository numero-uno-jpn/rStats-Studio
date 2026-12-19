// rStats.js SSmicmen (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSmicmen',
  area: 'regression',
  category: 'models',
  title: { en: "Michaelis–Menten self-start model", ja: "Michaelis–Menten 自己開始モデル" },
  terms: { en: ["self-starting model", "Michaelis Menten", "enzyme kinetics", "saturation curve", "nls"], ja: ["自己開始型モデル", "Michaelis–Menten", "酵素反応速度論", "飽和曲線", "nls"] },
  overloads: [{ id: 'sig-01', columns: { input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { input: 'dose' }, values: { Vm: 100, K: 2.5 } } }],
};
