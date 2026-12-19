// rStats.js ssizeEpi (rstats-ui metadata: tests-4.json).
export default {
  fn: 'ssizeEpi', area: 'tests', category: 'survival',
  title: { en: "Total sample size for a Cox model", ja: "Cox モデルの総標本サイズ" },
  terms: { en: ["Cox model", "sample size", "Schoenfeld", "hazard ratio", "survival power"], ja: ["Coxモデル", "標本サイズ", "Schoenfeld", "ハザード比", "生存時間の検出力"] },
  overloads: [{ id: 'sig-01', example: { values: { power: 0.8, theta: 0.7, p: 0.5, psi: 0.6, rho2: 0.1 } }}],
};
