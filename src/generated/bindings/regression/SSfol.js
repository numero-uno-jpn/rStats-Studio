// rStats.js SSfol (rstats-ui metadata: regression-1.json).
export default {
  fn: 'SSfol',
  area: 'regression',
  category: 'models',
  title: { en: "First-order pharmacokinetic compartment self-start model", ja: "一次薬物動態コンパートメント自己開始モデル" },
  terms: { en: ["self-starting model", "pharmacokinetics", "first-order absorption", "elimination", "nls"], ja: ["自己開始型モデル", "薬物動態", "一次吸収", "消失", "nls"] },
  overloads: [{ id: 'sig-01', columns: { Dose: 'values', input: 'values' }, example: { data: { dataset: 'self-start-logistic' }, columns: { Dose: 'administered_dose', input: 'dose' }, values: { lKe: -1.6094379124341003, lKa: 0, lCl: -0.6931471805599453 } } }],
};
