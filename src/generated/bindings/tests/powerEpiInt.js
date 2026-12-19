// rStats.js powerEpiInt (rstats-ui metadata: tests-3.json).
export default {
  fn: 'powerEpiInt',
  area: 'tests',
  category: 'survival',
  title: { en: "Power of a Cox-model interaction test", ja: "Cox モデルの交互作用検定の検出力" },
  terms: { en: ["Cox model", "interaction", "survival power", "hazard ratio", "binary covariates"], ja: ["Coxモデル", "交互作用", "生存時間の検出力", "ハザード比", "二値共変量"] },
  overloads: [{ id: 'sig-01'  , example: { values: { n: 300, theta: 0.7, psi: 0.6, covariates: { p: 0.5, G: 1.1, rho2: 0.1 } } }}],
};
